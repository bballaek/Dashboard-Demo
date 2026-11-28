"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
  type ComponentProps,
} from "react";
import { Dialog } from "@base-ui/react/dialog";
import { Drawer as VaulDrawer } from "vaul";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const DESKTOP_QUERY = "(min-width: 768px)";

function subscribeViewport(callback: () => void) {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function desktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

export function useIsDesktop() {
  return useSyncExternalStore(subscribeViewport, desktopSnapshot, () => false);
}

interface ResponsiveDrawerContextValue {
  isDesktop: boolean;
  close: () => void;
}

const ResponsiveDrawerContext = createContext<ResponsiveDrawerContextValue | null>(null);

export function useResponsiveDrawer() {
  const context = useContext(ResponsiveDrawerContext);
  if (!context) {
    throw new Error("useResponsiveDrawer must be used within a ResponsiveDrawer");
  }
  return context;
}

export interface ResponsiveDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseComplete?: () => void;
  desktopWidth?: string;
  className?: string;
  children: ReactNode;
}

export function ResponsiveDrawer({
  open,
  onOpenChange,
  onCloseComplete,
  desktopWidth = "max-w-md",
  className,
  children,
}: ResponsiveDrawerProps) {
  const isDesktop = useIsDesktop();
  const reducedMotion = useReducedMotion();
  const offscreen = reducedMotion ? 0 : "calc(100% + 4px)";

  const close = () => onOpenChange(false);

  if (isDesktop) {
    return (
      <ResponsiveDrawerContext.Provider value={{ isDesktop: true, close }}>
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
          <AnimatePresence onExitComplete={onCloseComplete}>
            {open && (
              <Dialog.Portal keepMounted>
                <Dialog.Backdrop
                  className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs"
                  render={
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    />
                  }
                />
                <Dialog.Popup
                  className={cn(
                    "fixed inset-y-0 right-0 z-50 flex h-dvh w-full flex-col overflow-hidden border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)] outline-none",
                    desktopWidth,
                    className,
                  )}
                  render={
                    <motion.div
                      key="desktop-drawer"
                      initial={{ x: offscreen, opacity: reducedMotion ? 0 : 1 }}
                      animate={{ x: 0, opacity: 1 }}
                      exit={{ x: offscreen, opacity: reducedMotion ? 0 : 1 }}
                      transition={
                        reducedMotion
                          ? { duration: 0.15 }
                          : { type: "spring", duration: 0.45, bounce: 0 }
                      }
                    />
                  }
                >
                  {children}
                </Dialog.Popup>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </Dialog.Root>
      </ResponsiveDrawerContext.Provider>
    );
  }

  // Mobile mode: Vaul Bottom Sheet Drawer
  return (
    <ResponsiveDrawerContext.Provider value={{ isDesktop: false, close }}>
      <VaulDrawer.Root
        open={open}
        onOpenChange={onOpenChange}
        onAnimationEnd={(isOpen) => {
          if (!isOpen && onCloseComplete) {
            onCloseComplete();
          }
        }}
        dismissible
      >
        <VaulDrawer.Portal>
          <VaulDrawer.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs transition-opacity duration-200" />
          <VaulDrawer.Content
            className={cn(
              "fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col rounded-t-[20px] border-t border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl outline-none overscroll-contain",
              className,
            )}
          >
            {/* Native drag handle */}
            <div className="flex shrink-0 justify-center pt-3 pb-1">
              <VaulDrawer.Handle className="h-1.5 w-12 rounded-full bg-gray-400/60 dark:bg-gray-600" />
            </div>
            {children}
          </VaulDrawer.Content>
        </VaulDrawer.Portal>
      </VaulDrawer.Root>
    </ResponsiveDrawerContext.Provider>
  );
}

export function ResponsiveDrawerTitle({
  className,
  children,
  ...props
}: ComponentProps<"h2">) {
  const { isDesktop } = useResponsiveDrawer();
  if (isDesktop) {
    return (
      <Dialog.Title className={className} {...props}>
        {children}
      </Dialog.Title>
    );
  }
  return (
    <VaulDrawer.Title className={className} {...props}>
      {children}
    </VaulDrawer.Title>
  );
}

export function ResponsiveDrawerDescription({
  className,
  children,
  ...props
}: ComponentProps<"p">) {
  const { isDesktop } = useResponsiveDrawer();
  if (isDesktop) {
    return (
      <Dialog.Description className={className} {...props}>
        {children}
      </Dialog.Description>
    );
  }
  return (
    <VaulDrawer.Description className={className} {...props}>
      {children}
    </VaulDrawer.Description>
  );
}

export function ResponsiveDrawerClose({
  className,
  children,
  "aria-label": ariaLabel,
  onClick,
  ...props
}: ComponentProps<"button">) {
  const { isDesktop, close } = useResponsiveDrawer();
  if (isDesktop) {
    return (
      <Dialog.Close
        className={className}
        aria-label={ariaLabel}
        onClick={onClick}
        {...props}
      >
        {children}
      </Dialog.Close>
    );
  }
  return (
    <VaulDrawer.Close
      className={className}
      aria-label={ariaLabel}
      onClick={(e) => {
        onClick?.(e);
        close();
      }}
      {...props}
    >
      {children}
    </VaulDrawer.Close>
  );
}

