import { $generateHtmlFromNodes } from "@lexical/html";
import { LexicalEditor, SerializedEditorState } from "lexical";

type LexicalTextNode = {
  detail: number;
  format: number;
  mode: string;
  style: string;
  text: string;
  type: "text";
  version: number;
};

type LexicalElementNode = {
  children: (LexicalTextNode | LexicalElementNode)[];
  direction: "ltr" | "rtl";
  format: string;
  indent: number;
  type: string;
  version: number;
  tag?: string;
  headingTag?: string;
  style?: string;
  // Image-specific properties
  src?: string;
  alt?: string;
  width?: string;
  height?: string;
};

// Call this function inside editor.update() block
export function convertEditorStateToHtml(editor: LexicalEditor): string {
  let html = "";
  editor.update(() => {
    html = $generateHtmlFromNodes(editor, null);
  });
  return html;
}

// Extract text formatting from computed styles or inline styles
const extractTextFormat = (element: HTMLElement): number => {
  let format = 0;
  const style = window.getComputedStyle(element);

  // Bold
  if (
    style.fontWeight === "bold" ||
    parseInt(style.fontWeight) >= 600 ||
    element.style.fontWeight === "bold" ||
    element.tagName === "B" ||
    element.tagName === "STRONG"
  ) {
    format |= 1; // Bold flag
  }

  // Italic
  if (
    style.fontStyle === "italic" ||
    element.style.fontStyle === "italic" ||
    element.tagName === "I" ||
    element.tagName === "EM"
  ) {
    format |= 2; // Italic flag
  }

  // Underline
  if (
    style.textDecoration.includes("underline") ||
    element.style.textDecoration.includes("underline") ||
    element.tagName === "U"
  ) {
    format |= 4; // Underline flag
  }

  // Strikethrough
  if (
    style.textDecoration.includes("line-through") ||
    element.style.textDecoration.includes("line-through") ||
    element.tagName === "S" ||
    element.tagName === "STRIKE" ||
    element.tagName === "DEL"
  ) {
    format |= 8; // Strikethrough flag
  }

  return format;
};

// Extract inline styles from element
const extractInlineStyles = (element: HTMLElement): string => {
  const styles: string[] = [];
  const computedStyle = window.getComputedStyle(element);

  // Color
  if (element.style.color || computedStyle.color !== "rgb(0, 0, 0)") {
    styles.push(`color: ${element.style.color || computedStyle.color}`);
  }

  // Background color
  if (
    element.style.backgroundColor ||
    computedStyle.backgroundColor !== "rgba(0, 0, 0, 0)"
  ) {
    const bgColor =
      element.style.backgroundColor || computedStyle.backgroundColor;
    if (bgColor !== "rgba(0, 0, 0, 0)" && bgColor !== "transparent") {
      styles.push(`background-color: ${bgColor}`);
    }
  }

  // Font size
  if (element.style.fontSize) {
    styles.push(`font-size: ${element.style.fontSize}`);
  }

  // Font family
  if (element.style.fontFamily) {
    styles.push(`font-family: ${element.style.fontFamily}`);
  }

  // Add other common style properties
  const styleProps = [
    "font-weight",
    "font-style",
    "text-decoration",
    "text-align",
    "line-height",
    "letter-spacing",
    "text-transform",
  ];

  styleProps.forEach((prop) => {
    if (element.style.getPropertyValue(prop)) {
      styles.push(`${prop}: ${element.style.getPropertyValue(prop)}`);
    }
  });

  return styles.join("; ");
};

// Convert HTML node to Lexical node recursively
const convertHtmlNodeToLexical = (
  node: Node
): LexicalTextNode | LexicalElementNode | null => {
  if (node.nodeType === Node.TEXT_NODE) {
    const textContent = node.textContent?.trim();
    if (!textContent) return null;

    return {
      detail: 0,
      format: 0,
      mode: "normal",
      style: "",
      text: textContent,
      type: "text",
      version: 1,
    };
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const element = node as HTMLElement;
    const tagName = element.tagName.toLowerCase();
    // Handle images
    if (tagName === "img") {
      return {
        children: [],
        direction: "ltr",
        format: "",
        indent: 0,
        type: "image",
        version: 1,
        src: element.getAttribute("src") || "",
        alt: element.getAttribute("alt") || "",
        width: element.getAttribute("width") || "inherit",
        height: element.getAttribute("height") || "inherit",
        style: extractInlineStyles(element),
      } as LexicalElementNode;
    }
    // Handle text nodes with formatting
    if (
      [
        "span",
        "b",
        "strong",
        "i",
        "em",
        "u",
        "s",
        "strike",
        "del",
        "mark",
      ].includes(tagName)
    ) {
      const children: (LexicalTextNode | LexicalElementNode)[] = [];

      Array.from(element.childNodes).forEach((child) => {
        const converted = convertHtmlNodeToLexical(child);
        if (converted) {
          if (converted.type === "text") {
            // Apply formatting to text node
            converted.format = extractTextFormat(element);
            converted.style = extractInlineStyles(element);
          }
          children.push(converted);
        }
      });

      // If it's just a formatting element, return its children directly
      if (children.length === 1 && children[0].type === "text") {
        return children[0];
      }

      return {
        children,
        direction: "ltr",
        format: "",
        indent: 0,
        type: "span",
        version: 1,
        style: extractInlineStyles(element),
      };
    }

    // Handle block elements
    const children: (LexicalTextNode | LexicalElementNode)[] = [];

    Array.from(element.childNodes).forEach((child) => {
      const converted = convertHtmlNodeToLexical(child);
      if (converted) {
        children.push(converted);
      }
    });

    // If no children, create a text node with the element's text content
    if (children.length === 0) {
      const textContent = element.textContent?.trim();
      if (textContent) {
        children.push({
          detail: 0,
          format: extractTextFormat(element),
          mode: "normal",
          style: extractInlineStyles(element),
          text: textContent,
          type: "text",
          version: 1,
        });
      }
    }

    // Determine node type based on tag
    let type = "paragraph";
    const extra: Partial<LexicalElementNode> = {};

    if (tagName.match(/^h[1-6]$/)) {
      type = "heading";
      extra.tag = tagName;
    } else if (tagName === "pre") {
      type = "code";
    } else if (tagName === "blockquote") {
      type = "quote";
    } else if (tagName === "ul") {
      type = "list";
      extra.tag = "ul";
    } else if (tagName === "ol") {
      type = "list";
      extra.tag = "ol";
    } else if (tagName === "li") {
      type = "listitem";
    } else if (tagName === "div") {
      type = "paragraph";
    }

    return {
      children,
      direction: "ltr",
      format: "",
      indent: 0,
      type,
      version: 1,
      style: extractInlineStyles(element),
      ...extra,
    };
  }

  return null;
};

export const convertHtmlToEditorState = (
  htmlContent: string
): SerializedEditorState => {
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = htmlContent;

  const lexicalChildren: LexicalElementNode[] = [];

  Array.from(tempDiv.childNodes).forEach((node) => {
    const converted = convertHtmlNodeToLexical(node);
    if (converted && converted.type !== "text") {
      lexicalChildren.push(converted as LexicalElementNode);
    } else if (converted && converted.type === "text") {
      // Wrap standalone text nodes in paragraphs
      lexicalChildren.push({
        children: [converted],
        direction: "ltr",
        format: "",
        indent: 0,
        type: "paragraph",
        version: 1,
      });
    }
  });

  // Fallback: if no children, create a paragraph with all text content
  if (lexicalChildren.length === 0) {
    lexicalChildren.push({
      children: [
        {
          detail: 0,
          format: 0,
          mode: "normal",
          style: "",
          text: tempDiv.textContent || "",
          type: "text",
          version: 1,
        },
      ],
      direction: "ltr",
      format: "",
      indent: 0,
      type: "paragraph",
      version: 1,
    });
  }
  return {
    root: {
      children: lexicalChildren,
      direction: "ltr",
      format: "",
      indent: 0,
      type: "root",
      version: 1,
    },
  } as SerializedEditorState;
};
