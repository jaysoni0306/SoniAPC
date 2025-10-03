package com.journeo.core.config;

import com.journeo.core.domain.Role;
import com.journeo.core.domain.Tour;
import com.journeo.core.domain.TourPackage;
import com.journeo.core.domain.User;
import com.journeo.core.repository.TourPackageRepository;
import com.journeo.core.repository.TourRepository;
import com.journeo.core.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Configuration
@Profile("!test")
@ConditionalOnProperty(value = "journeo.demo-users.enabled", havingValue = "true", matchIfMissing = true)
@Slf4j
public class DemoDataConfig {

    private static final String ADMIN_EMAIL = "admin@journeo.demo";
    private static final String ADMIN_PASSWORD = "DemoAdmin!23";
    private static final String TRAVELER_EMAIL = "traveler@journeo.demo";
    private static final String TRAVELER_PASSWORD = "DemoTraveler!23";

    @Bean
    CommandLineRunner demoUsersInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            createUserIfMissing(
                    userRepository,
                    passwordEncoder,
                    ADMIN_EMAIL,
                    ADMIN_PASSWORD,
                    "Avery",
                    "Stone",
                    EnumSet.of(Role.ADMIN, Role.TOURIST)
            );

            createUserIfMissing(
                    userRepository,
                    passwordEncoder,
                    TRAVELER_EMAIL,
                    TRAVELER_PASSWORD,
                    "Jordan",
                    "River",
                    EnumSet.of(Role.TOURIST)
            );
        };
    }

    @Bean
    CommandLineRunner demoCatalogInitializer(TourRepository tourRepository, TourPackageRepository packageRepository) {
        return args -> seedToursAndPackages(tourRepository, packageRepository);
    }

    private void createUserIfMissing(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            String email,
            String rawPassword,
            String firstName,
            String lastName,
            Set<Role> roles
    ) {
        String normalizedEmail = email.toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            log.debug("Demo user {} already exists", normalizedEmail);
            return;
        }

        Instant now = Instant.now();
        User user = User.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(rawPassword))
                .firstName(firstName)
                .lastName(lastName)
                .roles(EnumSet.copyOf(roles))
                .build();
        user.setCreatedAt(now);
        user.setUpdatedAt(now);

        userRepository.save(user);
        log.info("Created demo user {} with roles {}", normalizedEmail, roles);
    }

    private void seedToursAndPackages(TourRepository tourRepository, TourPackageRepository packageRepository) {
    List<DemoTourSeed> tourSeeds = buildTourSeeds(LocalDate.now());
    for (DemoTourSeed seed : tourSeeds) {
        Tour tour = tourRepository.findByTitleIgnoreCase(seed.title())
            .map(existing -> applyTourSeed(existing, seed))
            .orElseGet(() -> applyTourSeed(new Tour(), seed));

        boolean newTour = tour.getId() == null;
        Tour savedTour = tourRepository.save(tour);
        if (newTour) {
        log.info("Created demo tour {} ({})", savedTour.getTitle(), savedTour.getId());
        }

        for (DemoPackageSeed packageSeed : seed.packages()) {
        TourPackage tourPackage = packageRepository
            .findByTourIdAndNameIgnoreCase(savedTour.getId(), packageSeed.name())
            .orElseGet(() -> {
                TourPackage created = new TourPackage();
                created.setTourId(savedTour.getId());
                created.setName(packageSeed.name());
                created.setBookedCount(0);
                return created;
            });

        boolean newPackage = tourPackage.getId() == null;
        applyPackageSeed(tourPackage, packageSeed, savedTour.getId());
        packageRepository.save(tourPackage);
        if (newPackage) {
            log.info("Added demo package {} for tour {}", tourPackage.getName(), savedTour.getTitle());
        }
        }
    }
    }

    private Tour applyTourSeed(Tour target, DemoTourSeed seed) {
    target.setTitle(seed.title());
    target.setDestination(seed.destination());
    target.setSummary(seed.summary());
    target.setDescription(seed.description());
    target.setBasePrice(seed.basePrice());
    target.setDurationDays(seed.durationDays());
    target.setStartDate(seed.startDate());
    target.setEndDate(seed.endDate());
    target.setFeatured(seed.featured());
    target.setImageUrls(new ArrayList<>(seed.imageUrls()));
    target.setTags(new ArrayList<>(seed.tags()));
    return target;
    }

    private void applyPackageSeed(TourPackage target, DemoPackageSeed seed, String tourId) {
    target.setTourId(tourId);
    target.setName(seed.name());
    target.setDescription(seed.description());
    target.setPrice(seed.price());
    target.setCapacity(seed.capacity());
    target.setAvailableFrom(seed.availableFrom());
    target.setAvailableUntil(seed.availableUntil());
    target.setInclusions(new ArrayList<>(seed.inclusions()));
    target.setExclusions(new ArrayList<>(seed.exclusions()));
    }

    private List<DemoTourSeed> buildTourSeeds(LocalDate today) {
    LocalDate q1 = today.plusMonths(1);
    LocalDate q2 = today.plusMonths(3);
    LocalDate q3 = today.plusMonths(5);
    LocalDate q4 = today.plusMonths(7);

    return List.of(
        new DemoTourSeed(
            "Aurora Horizons", 
            "Reykjavik, Iceland",
            "Chase the northern lights with geothermal retreats and glacier adventures.",
            "Spend crisp Nordic evenings beneath Iceland's winter skies while expert guides help you photograph the aurora. Daylight hours bring glacier hikes, geothermal lagoon visits, and intimate tastings at farm-to-table venues.",
            new BigDecimal("4899"),
            7,
            q1,
            q3,
            true,
            List.of(
                "https://images.unsplash.com/photo-1524156868115-1df77a20e47b",
                "https://images.unsplash.com/photo-1476610182048-b716b8518aae",
                "https://images.unsplash.com/photo-1534447677768-be436bb09401"
            ),
            List.of("adventure", "northern-lights", "boutique"),
            List.of(
                new DemoPackageSeed(
                    "Aurora Explorer",
                    "Small-group storytelling tour with evening aurora hunts and scenic glacier outings.",
                    new BigDecimal("4899"),
                    18,
                    q1,
                    q3,
                    List.of("Boutique hotel stays", "Evening aurora excursions", "Daily breakfast", "Sky lagoon soak"),
                    List.of("International flights", "Travel insurance")
                ),
                new DemoPackageSeed(
                    "Glacier Sky Suite",
                    "Luxury domes with private guides, helicopter glacier landing, and chef-hosted dinners.",
                    new BigDecimal("7399"),
                    10,
                    q1,
                    q4,
                    List.of("Sky suite accommodation", "Private glacier guide", "Helicopter overflight", "Chef tasting menu"),
                    List.of("International flights", "Personal equipment rentals")
                )
            )
        ),
        new DemoTourSeed(
            "Kyoto Slowcraft Retreat",
            "Kyoto, Japan",
            "Embrace mindful travel through tea ceremonies, artisan studios, and forest temples.",
            "This retreat balances cultural immersion with restorative downtime. Walk through Arashiyama's bamboo groves, learn indigo dyeing alongside master artisans, and savour seasonal kaiseki tasting menus.",
            new BigDecimal("3599"),
            6,
            q2,
            q4,
            true,
            List.of(
                "https://images.unsplash.com/photo-1549692520-acc6669e2f0c",
                "https://images.unsplash.com/photo-1512453979798-5ea266f8880c",
                "https://images.unsplash.com/photo-1549693578-d683be217e58"
            ),
            List.of("culture", "wellness", "handcrafted"),
            List.of(
                new DemoPackageSeed(
                    "Heritage Essentials",
                    "Curated ryokan stays, tea ceremony, and guided temple walks with storytelling hosts.",
                    new BigDecimal("3599"),
                    16,
                    q2,
                    q4,
                    List.of("Traditional ryokan lodging", "Tea ceremony workshop", "Guided temple walk", "Breakfast and dinner"),
                    List.of("International flights", "Optional sake tastings")
                ),
                new DemoPackageSeed(
                    "Artisan Residency",
                    "Hands-on studios with local artists, private garden meditation, and Michelin tasting.",
                    new BigDecimal("5299"),
                    8,
                    q2,
                    q4,
                    List.of("Design hotel", "Daily concierge support", "Studio time with artisans", "Michelin tasting dinner"),
                    List.of("International flights", "Airport transfers")
                )
            )
        ),
        new DemoTourSeed(
            "Patagonia Ridge Traverse",
            "El Chalten, Argentina",
            "Tackle windswept ridgelines, emerald lakes, and remote estancias with expert guides.",
            "Explore Patagonia's dramatic Fitz Roy massif with supported trekking, estancia hospitality, and glacier navigation workshops. Evenings end with hearty asados and stargazing.",
            new BigDecimal("4199"),
            8,
            q1.plusWeeks(2),
            q3.plusMonths(1),
            false,
            List.of(
                "https://images.unsplash.com/photo-1521292270410-a8c3530bf2c0",
                "https://images.unsplash.com/photo-1590420482583-6d99d692ff71",
                "https://images.unsplash.com/photo-1523419409543-0c1df022bdd1"
            ),
            List.of("expedition", "mountains", "outdoors"),
            List.of(
                new DemoPackageSeed(
                    "Basecamp Trekker",
                    "Guided hikes with estancia lodging, glacier clinic, and daily gear support.",
                    new BigDecimal("4199"),
                    20,
                    q1.plusWeeks(2),
                    q3,
                    List.of("Mountain guide team", "Estancia lodging", "Daily breakfast", "Glacier safety workshop"),
                    List.of("International flights", "Personal trekking gear")
                ),
                new DemoPackageSeed(
                    "Summit Plus",
                    "Technical summit attempt with climbing guides, heli transfer, and recovery spa night.",
                    new BigDecimal("6899"),
                    6,
                    q1.plusWeeks(3),
                    q3.plusMonths(1),
                    List.of("IFMGA guide ratio 1:2", "Helicopter approach flight", "All technical gear", "Recovery spa evening"),
                    List.of("International flights", "Medical insurance")
                )
            )
        )
    );
    }

    private record DemoTourSeed(
        String title,
        String destination,
        String summary,
        String description,
        BigDecimal basePrice,
        int durationDays,
        LocalDate startDate,
        LocalDate endDate,
        boolean featured,
        List<String> imageUrls,
        List<String> tags,
        List<DemoPackageSeed> packages
    ) {
    }

    private record DemoPackageSeed(
        String name,
        String description,
        BigDecimal price,
        int capacity,
        LocalDate availableFrom,
        LocalDate availableUntil,
        List<String> inclusions,
        List<String> exclusions
    ) {
    }
}
