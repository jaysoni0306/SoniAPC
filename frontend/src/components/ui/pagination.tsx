import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ButtonHTMLAttributes } from "react";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}

interface PaginationButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

function PaginationButton({ className, active, ...props }: PaginationButtonProps) {
  return (
    <button
      className={cn(
        "flex h-9 min-w-[2.25rem] items-center justify-center rounded-md border text-sm transition hover:border-slate-400 hover:text-slate-900",
        active ? "border-slate-900 bg-slate-900 text-white" : "border-transparent text-slate-600",
        className
      )}
      {...props}
    />
  );
}

export function Pagination({ page, pageSize, total, onChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pages = Array.from({ length: totalPages }, (_, index) => index);

  const visiblePages = pages.filter((index) => {
    if (totalPages <= 5) {
      return true;
    }
    if (page <= 2) {
      return index <= 4;
    }
    if (page >= totalPages - 3) {
      return index >= totalPages - 5;
    }
    return Math.abs(index - page + 1) <= 2;
  });

  return (
    <div className="flex items-center justify-center gap-2">
      <PaginationButton
        onClick={() => onChange(Math.max(1, page - 1))}
        disabled={page === 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </PaginationButton>
      {visiblePages.map((index) => (
        <PaginationButton
          key={index}
          active={index + 1 === page}
          onClick={() => onChange(index + 1)}
        >
          {index + 1}
        </PaginationButton>
      ))}
      <PaginationButton
        onClick={() => onChange(Math.min(totalPages, page + 1))}
        disabled={page === totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </PaginationButton>
    </div>
  );
}
