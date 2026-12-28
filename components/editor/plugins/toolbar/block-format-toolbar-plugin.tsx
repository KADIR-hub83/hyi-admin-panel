"use client";

import { SelectItem } from "@/components/ui/select";
import {
  $isListNode,
  ListNode,
  INSERT_CHECK_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
} from "@lexical/list";
import { $isHeadingNode } from "@lexical/rich-text";
import { $createHeadingNode } from "@lexical/rich-text";
import { $createQuoteNode } from "@lexical/rich-text";
import { $createCodeNode } from "@lexical/code";
import { $wrapNodes } from "@lexical/selection";
import { $findMatchingParent, $getNearestNodeOfType } from "@lexical/utils";
import {
  $isRangeSelection,
  $isRootOrShadowRoot,
  BaseSelection,
  $getSelection,
  $createParagraphNode,
} from "lexical";
import { useToolbarContext } from "@/components/editor/context/toolbar-context";
import { useUpdateToolbarHandler } from "@/components/editor/editor-hooks/use-update-toolbar";
import { blockTypeToBlockName } from "@/components/editor/plugins/toolbar/block-format/block-format-data";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectTrigger,
} from "@/components/ui/select";

export function BlockFormatDropDown() {
  const { activeEditor, blockType, setBlockType } = useToolbarContext();

  function $updateToolbar(selection: BaseSelection) {
    if ($isRangeSelection(selection)) {
      const anchorNode = selection.anchor.getNode();
      let element =
        anchorNode.getKey() === "root"
          ? anchorNode
          : $findMatchingParent(anchorNode, (e) => {
              const parent = e.getParent();
              return parent !== null && $isRootOrShadowRoot(parent);
            });
      if (element === null) {
        element = anchorNode.getTopLevelElementOrThrow();
      }
      const elementKey = element.getKey();
      const elementDOM = activeEditor.getElementByKey(elementKey);
      if (elementDOM !== null) {
        if ($isListNode(element)) {
          const parentList = $getNearestNodeOfType<ListNode>(
            anchorNode,
            ListNode
          );
          const type = parentList
            ? parentList.getListType()
            : element.getListType();
          setBlockType(
            type === "bullet"
              ? "bullet"
              : type === "number"
              ? "number"
              : "check"
          );
        } else {
          const type = $isHeadingNode(element)
            ? element.getTag()
            : element.getType();
          if (type in blockTypeToBlockName) {
            setBlockType(type as keyof typeof blockTypeToBlockName);
          }
        }
      }
    }
  }

  useUpdateToolbarHandler($updateToolbar);

  const formatList = (listType: "bullet" | "number" | "check") => {
    activeEditor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) return;
      switch (listType) {
        case "bullet":
          activeEditor.dispatchCommand(
            INSERT_UNORDERED_LIST_COMMAND,
            undefined
          );
          break;
        case "number":
          activeEditor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
          break;
        case "check":
          activeEditor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined);
          break;
      }
    });
  };

  return (
    <Select
      value={blockType}
      onValueChange={(value) => {
        const selectedType = value as keyof typeof blockTypeToBlockName;
        setBlockType(selectedType);
        if (
          selectedType === "bullet" ||
          selectedType === "number" ||
          selectedType === "check"
        ) {
          formatList(selectedType);
        } else {
          activeEditor.update(() => {
            const selection = $getSelection();
            if (!$isRangeSelection(selection)) return;

            switch (selectedType) {
              case "paragraph":
                $wrapNodes(selection, () => $createParagraphNode());
                break;
              case "h1":
              case "h2":
              case "h3":
                $wrapNodes(selection, () => $createHeadingNode(selectedType));
                break;
              case "quote":
                $wrapNodes(selection, () => $createQuoteNode());
                break;
              case "code":
                $wrapNodes(selection, () => $createCodeNode());
                break;
              default:
                break;
            }
          });
        }
      }}
    >
      <SelectTrigger className="!h-8 w-min gap-1 bg-white">
        {blockTypeToBlockName[blockType].icon}
        <span>{blockTypeToBlockName[blockType].label}</span>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {Object.entries(blockTypeToBlockName).map(([type, { label }]) => (
            <SelectItem key={type} value={type}>
              {label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
