import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { generateAddonUrl } from "@/lib/config";
import { useConfig } from "@/contexts/ConfigContext";

export function MultiActionButton() {
  const { toast } = useToast();
  const config = useConfig();
  const [currentAction, setCurrentAction] = useState<number>(0);
  const addonUrl = generateAddonUrl(config);

  const handleInstall = () => {
    window.location.href = addonUrl.replace(/^https?:\/\//, "stremio://");
  };

  const handleInstallWeb = () => {
    const webUrl = `https://web.stremio.com/#/addons?addon=${encodeURIComponent(addonUrl)}`;
    window.open(webUrl, "_blank");
  };

  const fallbackCopyText = (text: string): boolean => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.width = "1px";
    textarea.style.height = "1px";
    textarea.style.padding = "0";
    textarea.style.border = "none";
    textarea.style.outline = "none";
    textarea.style.boxShadow = "none";
    textarea.style.background = "transparent";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }

    document.body.removeChild(textarea);
    return copied;
  };

  const handleCopyUrl = async () => {
    let copied = false;

    // navigator.clipboard is only available in secure contexts (HTTPS / localhost)
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(addonUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    // Fallback for insecure contexts (e.g. http://192.168.x.x)
    if (!copied) {
      copied = fallbackCopyText(addonUrl);
    }

    if (copied) {
      toast({
        title: "URL Copied",
        description: "The URL has been copied to your clipboard",
      });
    } else {
      toast({
        title: "Copy failed",
        description: "Select the URL in the text box and copy it manually",
        variant: "destructive",
      });
    }
  };
  
  const actions = [
    { label: 'Install', action: handleInstall },
    { label: 'Install Web', action: handleInstallWeb },
    { label: 'Copy URL', action: handleCopyUrl }
  ];

  const handleMainClick = () => {
    actions[currentAction].action();
  };

  return (
    <div className="w-full space-y-2">
      <div className="inline-flex rounded-md w-full">
        <Button
          onClick={handleMainClick}
          className="rounded-r-none border-r-0 pr-3 w-full"
          variant="default"
        >
          {actions[currentAction].label}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              className="rounded-l-none px-2 hover:bg-primary/90"
              variant="default"
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="bg-background border shadow-md">
            {actions.map((action, index) => (
              <DropdownMenuItem
                key={action.label}
                onClick={() => setCurrentAction(index)}
              >
                {action.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="w-full space-y-1">
        <label htmlFor="manifest-url" className="block text-xs font-medium text-gray-400">
          Manifest URL
        </label>
        <input
          id="manifest-url"
          type="text"
          readOnly
          value={addonUrl}
          onClick={(e) => e.currentTarget.select()}
          onFocus={(e) => e.currentTarget.select()}
          title="Manifest URL"
          className="w-full rounded-md border bg-background px-2 py-1 text-xs font-mono"
        />
      </div>
    </div>
  );
}

export default MultiActionButton;