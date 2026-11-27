"use client";

import { DocumentContent } from "@/app/lib/types";
import React from "react";

export type EditorNode = {
    type: string;
    text?: string;
    content?: EditorNode[];
    attrs?: Record<string, any>;
    marks?: {
        type: string;
        attrs?: Record<string, any>;
    }[];
};

type Props = {
    content: DocumentContent;
};

export default function VersionContentPreview({ content }: Props) {
    const renderNode = (
        node: EditorNode,
        index: number
    ): React.ReactNode => {
        const children = node.content?.map((child, i) =>
            renderNode(child, i)
        );

        switch (node.type) {
            case "doc":
                return <React.Fragment key={index}>{children}</React.Fragment>;

            case "paragraph":
                return (
                    <p key={index} className="mb-4 leading-7">
                        {children}
                    </p>
                );

            case "heading": {
                const level = Number(node.attrs?.level ?? 1);
                const headingClass: Record<number, string> = {
                    1: "text-3xl font-bold mb-5",
                    2: "text-2xl font-bold mb-4",
                    3: "text-xl font-semibold mb-3",
                    4: "text-lg font-semibold mb-3",
                    5: "text-base font-semibold mb-2",
                    6: "text-sm font-semibold mb-2",
                };

                const className = headingClass[level] ?? headingClass[1];

                switch (level) {
                    case 1: return <h1 key={index} className={className}>{children}</h1>;
                    case 2: return <h2 key={index} className={className}>{children}</h2>;
                    case 3: return <h3 key={index} className={className}>{children}</h3>;
                    case 4: return <h4 key={index} className={className}>{children}</h4>;
                    case 5: return <h5 key={index} className={className}>{children}</h5>;
                    default: return <h6 key={index} className={className}>{children}</h6>;
                }
            }

            case "bulletList":
            case "bullet_list":
                return (
                    <ul key={index} className="mb-4 ml-6 list-disc space-y-1">
                        {children}
                    </ul>
                );

            case "orderedList":
            case "ordered_list":
                return (
                    <ol key={index} className="mb-4 ml-6 list-decimal space-y-1">
                        {children}
                    </ol>
                );

            case "listItem":
            case "list_item":
                return <li key={index}>{children}</li>;

            case "text": {
                let text: React.ReactNode = node.text ?? "";

                node.marks?.forEach((mark) => {
                    switch (mark.type) {
                        case "bold":
                            text = <strong>{text}</strong>;
                            break;
                        case "italic":
                            text = <em>{text}</em>;
                            break;
                        case "underline":
                            text = <u>{text}</u>;
                            break;
                        case "strike":
                        case "strikethrough":
                            text = <s>{text}</s>;
                            break;
                        case "link":
                            text = (
                                <a
                                    href={mark.attrs?.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary underline"
                                >
                                    {text}
                                </a>
                            );
                            break;
                    }
                });

                return <React.Fragment key={index}>{text}</React.Fragment>;
            }

            case "hardBreak":
            case "hard_break":
                return <br key={index} />;
            
            case "blockquote":
                return (
                    <blockquote
                        key={index}
                        className="my-4 border-l-4 border-muted pl-4 italic text-muted-foreground"
                    >
                        {children}
                    </blockquote>
                );

            case "horizontalRule":
                return (
                    <hr key={index} className="my-6 border-border" />
                );

            case "codeBlock":
                return (
                    <pre
                        key={index}
                        className="my-4 overflow-x-auto rounded-lg bg-muted p-4 text-sm"
                    >
                        <code>{children}</code>
                    </pre>
                );

            default:
                return <React.Fragment key={index}>{children}</React.Fragment>;
        }
    };

    return (
        <article className="prose prose-slate max-w-none break-words dark:prose-invert">
            {renderNode(content, 0)}
        </article>
    );
}
