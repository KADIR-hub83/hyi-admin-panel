"use client";

import { useState } from "react";
import { $isLinkNode } from "@lexical/link";
import { $findMatchingParent } from "@lexical/utils";
import {
  $isElementNode,
  $isRangeSelection,
  BaseSelection,
  ElementFormatType,
  FORMAT_ELEMENT_COMMAND,
  INDENT_CONTENT_COMMAND,
  OUTDENT_CONTENT_COMMAND,
} from "lexical";
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  IndentDecreaseIcon,
  IndentIncreaseIcon,
} from "lucide-react";

import { useToolbarContext } from "@/components/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@/components/editor/editor-hooks/use-update-toolbar";
import { getSelectedNode } from "@/components/editor/utils/get-selected-node";
import { Separator } from "@/components/ui/separator";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const ELEMENT_FORMAT_OPTIONS: {
  [key in Exclude<ElementFormatType, "start" | "end" | "">]: {
    icon: React.ReactNode;
    iconRTL: string;
    name: string;
  };
} = {
  left: {
    icon: <AlignLeftIcon className="size-4" />,
    iconRTL: "left-align",
    name: "Left Align",
  },
  center: {
    icon: <AlignCenterIcon className="size-4" />,
    iconRTL: "center-align",
    name: "Center Align",
  },
  right: {
    icon: <AlignRightIcon className="size-4" />,
    iconRTL: "right-align",
    name: "Right Align",
  },
  justify: {
    icon: <AlignJustifyIcon className="size-4" />,
    iconRTL: "justify-align",
    name: "Justify Align",
  },
} as const;

export function ElementFormatToolbarPlugin() {
  const { activeEditor } = useToolbarContext();
  const [elementFormat, setElementFormat] = useState<ElementFormatType>("left");

  const $updateToolbar = (selection: BaseSelection) => {
    if ($isRangeSelection(selection)) {
      const node = getSelectedNode(selection);
      const parent = node.getParent();

      let matchingParent;
      if ($isLinkNode(parent)) {
        // If node is a link, we need to fetch the parent paragraph node to set format
        matchingParent = $findMatchingParent(
          node,
          (parentNode) => $isElementNode(parentNode) && !parentNode.isInline()
        );
      }
      setElementFormat(
        $isElementNode(matchingParent)
          ? matchingParent.getFormatType()
          : $isElementNode(node)
          ? node.getFormatType()
          : parent?.getFormatType() || "left"
      );
    }
  };

  useUpdateToolbarHandler($updateToolbar);

  const handleValueChange = (value: string) => {
    if (!value) return; // Prevent unselecting current value

    setElementFormat(value as ElementFormatType);

    if (value === "indent") {
      activeEditor.dispatchCommand(INDENT_CONTENT_COMMAND, undefined);
    } else if (value === "outdent") {
      activeEditor.dispatchCommand(OUTDENT_CONTENT_COMMAND, undefined);
    } else {
      activeEditor.dispatchCommand(
        FORMAT_ELEMENT_COMMAND,
        value as ElementFormatType
      );
    }
  };

  return (
    <>
      <TooltipProvider delayDuration={100}>
        <ToggleGroup
          type="single"
          className="bg-white"
          value={elementFormat}
          defaultValue={elementFormat}
          onValueChange={handleValueChange}
        >
          {/* Alignment toggles with tooltips */}
          {Object.entries(ELEMENT_FORMAT_OPTIONS).map(([value, option]) => (
            <Tooltip key={value}>
              <TooltipTrigger asChild>
                <ToggleGroupItem
                  value={value}
                  variant="outline"
                  size="sm"
                  aria-label={option.name}
                  className={cn(
                    "bg-white cursor-pointer",
                    value === elementFormat &&
                      "text-white bg-brand-600 hover:text-white hover:bg-brand-700"
                  )}
                >
                  {option.icon}
                </ToggleGroupItem>
              </TooltipTrigger>
              <TooltipContent side="top">{option.name}</TooltipContent>
            </Tooltip>
          ))}
        </ToggleGroup>
        <Separator orientation="vertical" className="!h-7" />
        {/* Indentation toggles with tooltips */}
        <ToggleGroup
          type="single"
          value={elementFormat}
          defaultValue={elementFormat}
          onValueChange={handleValueChange}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <ToggleGroupItem
                value="outdent"
                aria-label="Outdent"
                variant="outline"
                size="sm"
                className="bg-white cursor-pointer hover:text-white hover:bg-brand-700"
              >
                <IndentDecreaseIcon className="size-4" />
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent side="top">Outdent</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <ToggleGroupItem
                value="indent"
                aria-label="Indent"
                variant="outline"
                size="sm"
                className="bg-white cursor-pointer hover:text-white hover:bg-brand-700"
              >
                <IndentIncreaseIcon className="size-4" />
              </ToggleGroupItem>
            </TooltipTrigger>
            <TooltipContent side="top">Indent</TooltipContent>
          </Tooltip>
        </ToggleGroup>
      </TooltipProvider>
    </>
  );
}
