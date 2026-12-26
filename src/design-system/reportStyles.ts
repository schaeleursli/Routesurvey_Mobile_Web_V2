// Keep standalone report HTML portable when the application stylesheet is absent.
export const reportStyles = {
    cell: 'border: 1px solid var(--border, #ddd); padding: 8px; min-width: 100px; display: table-cell !important;',
    cellPadding: 'padding: 5px',
    contentsBox: 'margin: 1.5em 0; padding: 1.5em; border: none; border-radius: 8px; background: transparent; page-break-inside: avoid;',
    contentsItem: 'display: flex; align-items: center; padding: 0.75em 0.5em; margin: 0.25em 0; border-bottom: 1px solid transparent; transition: background-color 0.2s ease; border-radius: 4px;',
    emptyContents: '<div data-toc-marker="true" style="margin: 1.5em 0; padding: 1.5em; border: none; border-radius: 8px; background: transparent; page-break-inside: avoid;"><h2 style="margin: 0 0 1em 0; padding-bottom: 0.75em; font-weight: 700; font-size: 1.5em; color: inherit; border-bottom: 1px solid transparent; text-transform: uppercase; letter-spacing: 0.5px;">Table of Contents</h2><p style="margin: 0.5em 0; color: inherit; font-style: italic; text-align: center; padding: 1em; opacity: 0.7;">No sections found in document.</p></div><div style="page-break-after: always;"></div>',
    image: 'display: block !important; max-width: 100% !important; height: auto !important; padding: 10px !important;',
    pastedCell: 'display: table-cell !important; padding: 5px !important; border: none !important; vertical-align: middle !important;',
    previewBox: 'padding: 20px; border: 1px dashed #ccc; background: #f9f9f9; text-align: center; color: #666;',
    previewNote: 'margin-top: 10px; font-size: 0.9em;',
    sectionHeading: 'border-bottom: 2px solid #eee; padding-bottom: 10px;',
    table: 'border-collapse: collapse; width: 100%; margin: 1em 0; border: 1px solid var(--border, #ddd); display: table !important; table-layout: auto;',
};
