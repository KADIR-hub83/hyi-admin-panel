"use client";

import { useCallback, useState } from "react";
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
} from "@lexical/selection";
import { $getSelection, $isRangeSelection, BaseSelection } from "lexical";
import { PaintBucketIcon } from "lucide-react";

import { useToolbarContext } from "@/components/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@/components/editor/editor-hooks/use-update-toolbar";
import ColorPicker from "@/components/editor/editor-ui/colorpicker";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function FontBackgroundToolbarPlugin() {
  const { activeEditor } = useToolbarContext();

  const [bgColor, setBgColor] = useState("#fff");

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection)) {
      setBgColor(
        $getSelectionStyleValueForProperty(
          selection,
          "background-color",
          "#fff"
        )
      );
    }
  };

  useUpdateToolbarHandler($updateToolbar);

  const applyStyleText = useCallback(
    (styles: Record<string, string>, skipHistoryStack?: boolean) => {
      activeEditor.update(
        () => {
          const selection = $getSelection();
          if (selection !== null) {
            $patchStyleText(selection, styles);
          }
        },
        skipHistoryStack ? { tag: "historic" } : {}
      );
    },
    [activeEditor]
  );

  const onBgColorSelect = useCallback(
    (value: string, skipHistoryStack: boolean) => {
      applyStyleText({ "background-color": value }, skipHistoryStack);
    },
    [applyStyleText]
  );

  const isActive = bgColor !== "#fff";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div>
          <ColorPicker
            icon={<PaintBucketIcon className="size-4" />}
            color={bgColor}
            onChange={onBgColorSelect}
            title="text background color"
            className={cn(
              "bg-white border px-2 py-1 rounded cursor-pointer",
              isActive &&
                "text-white bg-brand-600 hover:text-white hover:bg-brand-700"
            )}
          />
        </div>
      </TooltipTrigger>
      <TooltipContent side="top">Text Background Color</TooltipContent>
    </Tooltip>
  );
}
