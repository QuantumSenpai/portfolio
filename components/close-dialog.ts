export function closeDialog(panel: HTMLDialogElement | null, paused: boolean) {
  if (!panel?.open || panel.hasAttribute("data-closing")) return;
  if (paused || !panel.animate) {
    panel.close();
    return;
  }
  const { opacity, transform } = getComputedStyle(panel);
  panel.dataset.closing = "";
  const motion = panel.animate([
    { opacity, transform },
    { opacity: 0, transform: "translateY(12px) scale(.98)" },
  ], { duration: 170, easing: "cubic-bezier(.23, 1, .32, 1)", fill: "forwards" });
  const finish = () => {
    panel.close();
    motion.cancel();
  };
  void motion.finished.then(finish, finish);
}
