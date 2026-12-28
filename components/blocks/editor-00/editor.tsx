"use client";

import {
  InitialConfigType,
  LexicalComposer,
} from "@lexical/react/LexicalComposer";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { EditorState, SerializedEditorState, LexicalEditor } from "lexical";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useEffect, useRef, forwardRef, useImperativeHandle } from "react";

import { editorTheme } from "@/components/editor/themes/editor-theme";
import { TooltipProvider } from "@/components/ui/tooltip";

import { nodes } from "./nodes";
import { Plugins } from "./plugins";
import { ToolbarPlugin } from "@/components/editor/plugins/toolbar/toolbar-plugin";
import { ClearFormattingToolbarPlugin } from "@/components/editor/plugins/toolbar/clear-formatting-toolbar-plugin";
import { FontSizeToolbarPlugin } from "@/components/editor/plugins/toolbar/font-size-toolbar-plugin";
import { FontColorToolbarPlugin } from "@/components/editor/plugins/toolbar/font-color-toolbar-plugin";
import { FontBackgroundToolbarPlugin } from "@/components/editor/plugins/toolbar/font-background-toolbar-plugin";
import { FontFamilyToolbarPlugin } from "@/components/editor/plugins/toolbar/font-family-toolbar-plugin";
import { FontFormatToolbarPlugin } from "@/components/editor/plugins/toolbar/font-format-toolbar-plugin";
import { ElementFormatToolbarPlugin } from "@/components/editor/plugins/toolbar/element-format-toolbar-plugin";
import { BlockFormatDropDown } from "@/components/editor/plugins/toolbar/block-format-toolbar-plugin";
import { SubSuperToolbarPlugin } from "@/components/editor/plugins/toolbar/subsuper-toolbar-plugin";
import { ImageToolbarPlugin } from "@/components/editor/plugins/toolbar/image-toolbar-plugin";
// import { LinkToolbarPlugin } from "@/components/editor/plugins/toolbar/link-toolbar-plugin";
import { cn } from "@/lib/utils";

const editorConfig: InitialConfigType = {
  namespace: "Editor",
  theme: editorTheme,
  nodes,
  onError: (error: Error) => {
    console.error(error);
  },
};

// Plugin to expose editor instance via ref
function EditorRefPlugin({
  onEditorReady,
}: {
  onEditorReady?: (editor: LexicalEditor) => void;
}) {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    if (onEditorReady) {
      onEditorReady(editor);
    }
  }, [editor, onEditorReady]);
  return null;
}

// Plugin to handle external state updates
function EditorStateUpdatePlugin({
  editorSerializedState,
}: {
  editorSerializedState?: SerializedEditorState;
}) {
  const [editor] = useLexicalComposerContext();
  const lastExternalStateRef = useRef<string>("");
  const isInternalUpdateRef = useRef(false);

  useEffect(() => {
    if (editorSerializedState && !isInternalUpdateRef.current) {
      const newSerializedString = JSON.stringify(editorSerializedState);

      // Only update if this is truly an external change
      if (newSerializedString !== lastExternalStateRef.current) {
        editor.update(() => {
          const editorStateFromJSON =
            editor.parseEditorState(newSerializedString);
          editor.setEditorState(editorStateFromJSON);
        });
        lastExternalStateRef.current = newSerializedString;
      }
    }

    // Reset the internal update flag
    isInternalUpdateRef.current = false;
  }, [editor, editorSerializedState]);

  // Track when changes come from user input
  useEffect(() => {
    const removeListener = editor.registerUpdateListener(({ editorState }) => {
      isInternalUpdateRef.current = true;
      lastExternalStateRef.current = JSON.stringify(editorState.toJSON());
    });

    return removeListener;
  }, [editor]);

  return null;
}

interface EditorProps {
  editorState?: EditorState;
  editorSerializedState?: SerializedEditorState;
  onChange?: (editorState: EditorState) => void;
  onSerializedChange?: (editorSerializedState: SerializedEditorState) => void;
  readOnly?: boolean;
  className?: string;
  height?: string | number;
}

export const Editor = forwardRef<LexicalEditor, EditorProps>(
  (
    {
      editorState,
      editorSerializedState,
      onChange,
      onSerializedChange,
      readOnly = false,
      className,
      height,
    },
    ref
  ) => {
    const internalEditorRef = useRef<LexicalEditor | null>(null);

    useImperativeHandle(ref, () => internalEditorRef.current as LexicalEditor);

    const handleEditorReady = (editor: LexicalEditor) => {
      internalEditorRef.current = editor;
    };

    return (
      <div
        className={cn(
          "bg-background overflow-hidden rounded-lg border shadow",
          className
        )}
        style={height ? { height } : undefined}
      >
        <LexicalComposer
          initialConfig={{
            ...editorConfig,
            editorState:
              editorState ??
              (editorSerializedState
                ? JSON.stringify(editorSerializedState)
                : undefined),
            editable: !readOnly,
          }}
        >
          <TooltipProvider>
            <EditorRefPlugin onEditorReady={handleEditorReady} />
            <EditorStateUpdatePlugin
              editorSerializedState={editorSerializedState}
            />
            <HistoryPlugin />
            {!readOnly && (
              <ToolbarPlugin>
                {() => (
                  <div className="flex flex-wrap items-center gap-1 border-b bg-brand-100 px-4 py-2 text-muted-foreground">
                    <FontFormatToolbarPlugin format="bold" />
                    <FontFormatToolbarPlugin format="italic" />
                    <FontFormatToolbarPlugin format="underline" />
                    <FontFormatToolbarPlugin format="strikethrough" />
                    <BlockFormatDropDown />
                    <ElementFormatToolbarPlugin />
                    <FontFamilyToolbarPlugin />
                    <FontSizeToolbarPlugin />
                    <SubSuperToolbarPlugin />
                    {/* <LinkToolbarPlugin /> */}
                    <FontColorToolbarPlugin />
                    <FontBackgroundToolbarPlugin />
                    <ImageToolbarPlugin />
                    <ClearFormattingToolbarPlugin />
                  </div>
                )}
              </ToolbarPlugin>
            )}
            <Plugins />
            {!readOnly && (onChange || onSerializedChange) && (
              <OnChangePlugin
                ignoreSelectionChange={true}
                onChange={(editorState) => {
                  onChange?.(editorState);
                  onSerializedChange?.(editorState.toJSON());
                }}
              />
            )}
          </TooltipProvider>
        </LexicalComposer>
      </div>
    );
  }
);

Editor.displayName = "Editor";
