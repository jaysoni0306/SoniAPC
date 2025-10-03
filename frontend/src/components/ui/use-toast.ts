import * as React from "react";

import { ToastAction, ToastProps } from "./toast";

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 4500;

const generateToastId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10);

export type ToasterToast = ToastProps & {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactElement<typeof ToastAction>;
};

type ToastActionType =
  | { type: "ADD_TOAST"; toast: ToasterToast }
  | { type: "UPDATE_TOAST"; toast: Partial<ToasterToast> & Pick<ToasterToast, "id"> }
  | { type: "DISMISS_TOAST"; toastId?: ToasterToast["id"] }
  | { type: "REMOVE_TOAST"; toastId?: ToasterToast["id"] };

interface ToastState {
  toasts: ToasterToast[];
}

type UseToastReturn = ToastState & {
  toast: typeof toast;
  dismiss: (toastId?: string) => void;
};

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>();
const listeners = new Set<(state: ToastState) => void>();
let memoryState: ToastState = { toasts: [] };

const toastReducer = (state: ToastState, action: ToastActionType): ToastState => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT)
      };
    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((toastItem) =>
          toastItem.id === action.toast.id ? { ...toastItem, ...action.toast } : toastItem
        )
      };
    case "DISMISS_TOAST": {
      const { toastId } = action;
      if (!toastId) {
        return {
          ...state,
          toasts: state.toasts.map((toastItem) => ({ ...toastItem, open: false }))
        };
      }
      return {
        ...state,
        toasts: state.toasts.map((toastItem) =>
          toastItem.id === toastId ? { ...toastItem, open: false } : toastItem
        )
      };
    }
    case "REMOVE_TOAST":
      if (!action.toastId) {
        return { ...state, toasts: [] };
      }
      return {
        ...state,
        toasts: state.toasts.filter((toastItem) => toastItem.id !== action.toastId)
      };
    default:
      return state;
  }
};

const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) {
    return;
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId);
    dispatch({ type: "DISMISS_TOAST", toastId });
    setTimeout(() => dispatch({ type: "REMOVE_TOAST", toastId }), 1000);
  }, TOAST_REMOVE_DELAY);

  toastTimeouts.set(toastId, timeout);
};

const dispatch = (action: ToastActionType) => {
  if (action.type === "REMOVE_TOAST" && action.toastId) {
    toastTimeouts.delete(action.toastId);
  }
  memoryState = toastReducer(memoryState, action);
  listeners.forEach((listener) => listener(memoryState));
};

export type Toast = Omit<ToasterToast, "id">;

export function toast(props: Toast) {
  const id = generateToastId();

  const dismiss = () => {
    dispatch({ type: "DISMISS_TOAST", toastId: id });
    addToRemoveQueue(id);
  };

  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open: boolean) => {
        if (!open) dismiss();
      }
    }
  });

  addToRemoveQueue(id);

  return {
    id,
    dismiss,
    update: (next: ToasterToast) => dispatch({ type: "UPDATE_TOAST", toast: { ...next, id } })
  };
}

export function useToast(): UseToastReturn {
  const [state, setState] = React.useState<ToastState>(memoryState);

  React.useEffect(() => {
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);

  return {
    ...state,
    toast,
    dismiss: (toastId?: string) => {
      dispatch({ type: "DISMISS_TOAST", toastId });
      if (toastId) {
        addToRemoveQueue(toastId);
      }
    }
  };
}
