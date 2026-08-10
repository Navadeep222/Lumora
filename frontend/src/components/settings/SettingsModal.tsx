import { Bell, Palette, Shield } from "lucide-react";
import Modal from "../common/Modal";

type SettingsModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const settings = [
  {
    icon: Palette,
    label: "Appearance",
    value: "Uses the global Lumora theme toggle.",
  },
  {
    icon: Shield,
    label: "Privacy",
    value: "Frontend-ready privacy surface for future account settings.",
  },
  {
    icon: Bell,
    label: "Notifications",
    value: "Prepared for document processing updates.",
  },
];

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  return (
    <Modal
      description="Frontend settings surface for future integration."
      isOpen={isOpen}
      onClose={onClose}
      title="Settings"
    >
      <div className="space-y-3">
        {settings.map((setting) => (
          <div
            className="flex gap-3 rounded-2xl border border-black/10 bg-zinc-50 p-4 dark:border-white/10 dark:bg-white/[0.04]"
            key={setting.label}
          >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-violet-500/10 text-violet-600 dark:bg-violet-300/10 dark:text-violet-200">
              <setting.icon size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                {setting.label}
              </p>
              <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {setting.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
