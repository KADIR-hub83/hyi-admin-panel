"use client";

import { useCallback, useState } from "react";
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
} from "@lexical/selection";
import { $getSelection, $isRangeSelection, BaseSelection } from "lexical";
import { BaselineIcon } from "lucide-react";

import { useToolbarContext } from "@/components/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@/components/editor/editor-hooks/use-update-toolbar";
import ColorPicker from "@/components/editor/editor-ui/colorpicker";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function FontColorToolbarPlugin() {
  const { activeEditor } = useToolbarContext();
  const [fontColor, setFontColor] = useState("#000");

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection)) {
      setFontColor(
        $getSelectionStyleValueForProperty(selection, "color", "#000")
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

  const onFontColorSelect = useCallback(
    (value: string, skipHistoryStack: boolean) => {
      applyStyleText({ color: value }, skipHistoryStack);
    },
    [applyStyleText]
  );

  const isActive = fontColor !== "#000";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div>
          <ColorPicker
            icon={<BaselineIcon className="size-4" />}
            color={fontColor}
            onChange={onFontColorSelect}
            title="Text Color"
            className={cn(
              "bg-white px-2 py-1 rounded cursor-pointer border",
              isActive &&
                "text-white bg-brand-600 hover:text-white hover:bg-brand-700"
            )}
          />
        </div>
      </TooltipTrigger>
      <TooltipContent side="top">Text Color</TooltipContent>
    </Tooltip>
  );
}
