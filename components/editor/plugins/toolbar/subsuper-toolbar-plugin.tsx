"use client";

import { useState } from "react";
import { $isTableSelection } from "@lexical/table";
import { $isRangeSelection, BaseSelection, FORMAT_TEXT_COMMAND } from "lexical";
import { SubscriptIcon, SuperscriptIcon } from "lucide-react";

import { useToolbarContext } from "@/components/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@/components/editor/editor-hooks/use-update-toolbar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function SubSuperToolbarPlugin() {
  const { activeEditor } = useToolbarContext();
  const [isSubscript, setIsSubscript] = useState(false);
  const [isSuperscript, setIsSuperscript] = useState(false);

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection) || $isTableSelection(selection)) {
      setIsSubscript(selection.hasFormat("subscript"));
      setIsSuperscript(selection.hasFormat("superscript"));
    }
  };

  useUpdateToolbarHandler($updateToolbar);

  return (
    <ToggleGroup
      type="single"
      defaultValue={
        isSubscript ? "subscript" : isSuperscript ? "superscript" : ""
      }
    >
      {/* Tooltip for Subscript */}
      <Tooltip>
        <TooltipTrigger asChild>
          <ToggleGroupItem
            className={cn(
              "bg-white mr-1 cursor-pointer",
              isSubscript &&
                "text-white bg-brand-600 hover:text-white hover:bg-brand-700"
            )}
            value="subscript"
            size="sm"
            aria-label="Toggle subscript"
            onClick={() => {
              activeEditor.dispatchCommand(FORMAT_TEXT_COMMAND, "subscript");
            }}
            variant={"outline"}
          >
            <SubscriptIcon className="h-4 w-4" />
          </ToggleGroupItem>
        </TooltipTrigger>
        <TooltipContent side="top">Subscript</TooltipContent>
      </Tooltip>
      {/* Tooltip for Superscript */}
      <Tooltip>
        <TooltipTrigger asChild>
          <ToggleGroupItem
            className={cn(
              "bg-white cursor-pointer",
              isSuperscript &&
                "text-white bg-brand-600 hover:text-white hover:bg-brand-700"
            )}
            value="superscript"
            size="sm"
            aria-label="Toggle superscript"
            onClick={() => {
              activeEditor.dispatchCommand(FORMAT_TEXT_COMMAND, "superscript");
            }}
            variant={"outline"}
          >
            <SuperscriptIcon className="h-4 w-4" />
          </ToggleGroupItem>
        </TooltipTrigger>
        <TooltipContent side="top">Superscript</TooltipContent>
      </Tooltip>
    </ToggleGroup>
  );
}
