import { FavoritesFab } from "@/shared/favorites/FavoritesFab";
import { NotificationBell } from "@/shared/pwa/NotificationBell";
import { LanguageSwitcher } from "@/shared/ui/LanguageSwitcher";
import { ScrollToTopButton } from "@/shared/ui/ScrollToTopButton";

/**
 * Columna única de acciones flotantes (SPEC 28). El orden del DOM coincide con
 * el orden visual y con el del tabulador: favoritos → idioma → campana → arriba.
 */
export function FloatingActions() {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      <FavoritesFab />
      <LanguageSwitcher />
      <NotificationBell />
      <ScrollToTopButton />
    </div>
  );
}
