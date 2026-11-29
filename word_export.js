/**
 * Word (.docx) 导出
 * 从当前简历预览 DOM 提取可见内容，在浏览器本地生成可编辑文档。
 */
(function () {
    'use strict';

    const FONT_MAP = {
        default: 'Microsoft YaHei',
        song: 'SimSun',
        hei: 'SimHei',
        kaiti: 'KaiTi',
        fangsong: 'FangSong',
        yahei: 'Microsoft YaHei',
        serif: 'Georgia',
        mono: 'Consolas',
        lxting: 'KaiTi'
    };

    const PAGE_MARGIN_MM = { top: 18, right: 16, bottom: 18, left: 16 };
    const PAGE_WIDTH_MM = 210;
    const PHOTO_CELL_WIDTH_MM = 30;
    const PHOTO_MAX_WIDTH_MM = 24;
    const PHOTO_MAX_HEIGHT_MM = 32;

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function pointsToHalfPoints(value) {
        return Math.round(value * 2);
    }

    function pointsToTwips(value) {
        return Math.max(1, Math.round(value * 20));
    }

    function pixelsToPoints(value) {
        return parseFloat(value) * 0.75;
    }

    function pixelsToTwips(value) {
        return Math.max(0, Math.round(parseFloat(value) * 15));
    }

    function lengthInTwips(value, fallback) {
        const parsed = parseFloat(value);
        return Number.isFinite(parsed) ? pixelsToTwips(parsed) : Math.round(fallback);
    }

    function fontSizeInPoints(element, fallback) {
        if (!element) return fallback;
        const size = parseFloat(getComputedStyle(element).fontSize);
        return Number.isFinite(size) ? pixelsToPoints(size) : fallback;
    }

    function normalizeColor(value, fallback) {
        if (!value) return fallback;
        const color = String(value).trim();

        if (/^#[\da-f]{3}$/i.test(color)) {
            return color.slice(1).split('').map(function (char) {
                return char + char;
            }).join('').toUpperCase();
        }
        if (/^#[\da-f]{6}$/i.test(color)) {
            return color.slice(1).toUpperCase();
        }
        if (/^#[\da-f]{8}$/i.test(color)) {
            return color.slice(1, 7).toUpperCase();
        }

        const rgb = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (rgb) {
            return rgb.slice(1, 4).map(function (channel) {
                return clamp(parseInt(channel, 10), 0, 255).toString(16).padStart(2, '0');
            }).join('').toUpperCase();
        }

        return fallback;
    }

    function firstColor(value, fallback) {
        if (!value) return fallback;
        const match = String(value).match(/#[\da-f]{3,8}|rgba?\([^)]+\)/i);
        return normalizeColor(match ? match[0] : value, fallback);
    }

    function isTransparent(color) {
        return !color || color === 'transparent' || /^rgba\([^)]*,\s*0\s*\)$/i.test(color);
    }

    function isVisible(element) {
        if (!element) return false;
        const style = getComputedStyle(element);
        return style.display !== 'none' && style.visibility !== 'hidden';
    }

    function getSavedFont() {
        try {
            return localStorage.getItem('resume_font_family') || 'default';
        } catch (error) {
            return 'default';
        }
    }

    function createStyleModel(preview) {
        const pageStyle = getComputedStyle(preview);
        const content = preview.querySelector('.resume-content');
        const contentStyle = content ? getComputedStyle(content) : pageStyle;
        const title = preview.querySelector('.resume-title');
        const basicInfo = preview.querySelector('.info-item');
        const section = Array.from(preview.querySelectorAll('.resume-section')).find(isVisible);
        const sectionHeader = section ? section.querySelector('.section-header') : preview.querySelector('.section-header');
        const sectionBody = section ? section.querySelector('.section-body') : preview.querySelector('.section-body');
        const expTitle = section ? section.querySelector('.exp-title') : preview.querySelector('.exp-title');
        const expTime = section ? section.querySelector('.exp-time') : preview.querySelector('.exp-time');
        const expHeader = section ? section.querySelector('.exp-header') : preview.querySelector('.exp-header');
        const expItem = section ? section.querySelector('.exp-item') : preview.querySelector('.exp-item');
        const listItem = section ? section.querySelector('.bullet-list li, .skill-bullets li') : null;
        const certItem = section ? section.querySelector('.cert-item') : null;
        const basicGrid = preview.querySelector('.basic-info-grid');
        const basicWrapper = preview.querySelector('.basic-info-wrapper');
        const label = preview.querySelector('.info-label');
        const value = preview.querySelector('.info-value');
        const compactScale = clamp(parseFloat(pageStyle.getPropertyValue('--compact-scale')) || 1, 0.5, 1.5);
        const fontScale = clamp(parseFloat(pageStyle.getPropertyValue('--font-scale')) || compactScale, 0.5, 1.5);
        const spacingScale = clamp(parseFloat(pageStyle.getPropertyValue('--spacing-scale')) || compactScale, 0.4, 1.5);

        const bodyFontSize = clamp(fontSizeInPoints(sectionBody, 10 * fontScale), 8, 12);
        const bodyLineHeight = sectionBody ? parseFloat(getComputedStyle(sectionBody).lineHeight) : 0;
        const computedBodySize = sectionBody ? parseFloat(getComputedStyle(sectionBody).fontSize) : 0;
        const lineRatio = bodyLineHeight && computedBodySize ? bodyLineHeight / computedBodySize : 1.5;
        const bodyColor = normalizeColor(sectionBody ? getComputedStyle(sectionBody).color : '', '333333');
        const line = bodyLineHeight
            ? clamp(pixelsToTwips(bodyLineHeight), pointsToTwips(bodyFontSize * 1.05), pointsToTwips(bodyFontSize * 2))
            : pointsToTwips(bodyFontSize * clamp(lineRatio, 1.1, 2));

        const titleStyle = title ? getComputedStyle(title) : null;
        const sectionStyle = section ? getComputedStyle(section) : null;
        const headerStyle = sectionHeader ? getComputedStyle(sectionHeader) : null;
        const expHeaderStyle = expHeader ? getComputedStyle(expHeader) : null;
        const expItemStyle = expItem ? getComputedStyle(expItem) : null;
        const listItemStyle = listItem ? getComputedStyle(listItem) : null;
        const certItemStyle = certItem ? getComputedStyle(certItem) : null;
        const basicGridStyle = basicGrid ? getComputedStyle(basicGrid) : null;
        const basicWrapperStyle = basicWrapper ? getComputedStyle(basicWrapper) : null;
        const paddingLeft = parseFloat(contentStyle.paddingLeft) || 0;
        const paddingRight = parseFloat(contentStyle.paddingRight) || 0;
        const contentWidthPx = Math.max(320, preview.clientWidth - paddingLeft - paddingRight);
        const contentWidthTwips = Math.round(contentWidthPx * 15);
        const wordFont = FONT_MAP[getSavedFont()] || FONT_MAP.default;
        const timeSize = clamp(fontSizeInPoints(expTime, bodyFontSize - 0.5), 7.5, 11);
        const timeTexts = Array.from(preview.querySelectorAll('.exp-time')).filter(isVisible).map(function (node) {
            return node.textContent.trim();
        }).filter(Boolean);
        let maxTimeWidthPx = 0;
        if (timeTexts.length) {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            if (context) {
                context.font = timeSize + 'pt ' + wordFont;
                maxTimeWidthPx = Math.max.apply(null, timeTexts.map(function (text) {
                    return context.measureText(text).width;
                }));
            }
        }
        const timeWidthTwips = clamp(
            Math.ceil((maxTimeWidthPx + 12) * 15),
            Math.round(contentWidthTwips * 0.18),
            Math.round(contentWidthTwips * 0.32)
        );

        return {
            font: wordFont,
            fontScale: fontScale,
            spacingScale: spacingScale,
            titleSize: clamp(fontSizeInPoints(title, 18 * fontScale), 12, 24),
            titleColor: normalizeColor(titleStyle ? titleStyle.color : '', '333333'),
            basicSize: clamp(fontSizeInPoints(basicInfo, 10 * fontScale), 8, 11),
            labelColor: normalizeColor(label ? getComputedStyle(label).color : '', bodyColor),
            valueColor: normalizeColor(value ? getComputedStyle(value).color : '', bodyColor),
            sectionSize: clamp(fontSizeInPoints(sectionHeader, 11 * fontScale), 8, 13),
            sectionColor: normalizeColor(headerStyle ? headerStyle.color : '', bodyColor),
            bodySize: bodyFontSize,
            expSize: clamp(fontSizeInPoints(expTitle, bodyFontSize), 8, 12),
            expColor: normalizeColor(expTitle ? getComputedStyle(expTitle).color : '', bodyColor),
            timeSize: timeSize,
            timeColor: normalizeColor(expTime ? getComputedStyle(expTime).color : '', '666666'),
            bodyColor: bodyColor,
            line: line,
            titleAfter: lengthInTwips(titleStyle ? titleStyle.marginBottom : '', Math.round(160 * spacingScale)),
            infoAfter: lengthInTwips(basicWrapperStyle ? basicWrapperStyle.marginBottom : '', Math.round(120 * spacingScale)),
            sectionBefore: lengthInTwips(sectionStyle ? sectionStyle.marginBottom : '', Math.round(110 * spacingScale)),
            sectionAfter: lengthInTwips(headerStyle ? headerStyle.marginBottom : '', Math.round(50 * spacingScale)),
            itemAfter: lengthInTwips(expItemStyle ? expItemStyle.marginBottom : '', Math.round(70 * spacingScale)),
            headerAfter: lengthInTwips(expHeaderStyle ? expHeaderStyle.marginBottom : '', Math.round(16 * spacingScale)),
            paragraphAfter: lengthInTwips(listItemStyle ? listItemStyle.marginBottom : '', Math.round(20 * spacingScale)),
            listAfter: lengthInTwips(listItemStyle ? listItemStyle.marginBottom : '', Math.round(16 * spacingScale)),
            inlineAfter: lengthInTwips(certItemStyle ? certItemStyle.marginBottom : '', Math.round(30 * spacingScale)),
            infoItemAfter: lengthInTwips(basicGridStyle ? basicGridStyle.rowGap : '', Math.round(35 * spacingScale)),
            bulletIndent: lengthInTwips(listItemStyle ? listItemStyle.paddingLeft : '', Math.round(120 * spacingScale)),
            contentWidthTwips: contentWidthTwips,
            timeWidthTwips: timeWidthTwips,
            pageMargin: {
                top: lengthInTwips(contentStyle.paddingTop, Math.round(PAGE_MARGIN_MM.top / 25.4 * 72 * 20)),
                right: pixelsToTwips(paddingRight),
                bottom: lengthInTwips(contentStyle.paddingBottom, Math.round(PAGE_MARGIN_MM.bottom / 25.4 * 72 * 20)),
                left: pixelsToTwips(paddingLeft)
            },
            accentColor: firstColor(pageStyle.getPropertyValue('--resume-title-color'), '333333')
        };
    }

    function createTextRun(text, model, options) {
        const settings = options || {};
        return new docx.TextRun({
            text: text,
            font: model.font,
            size: pointsToHalfPoints(settings.size || model.bodySize),
            bold: !!settings.bold,
            color: settings.color || model.bodyColor
        });
    }

    function runsFromNode(node, model, options) {
        const settings = options || {};
        const runs = [];

        function appendText(text, bold, color) {
            if (!text) return;
            const parts = text.replace(/\r/g, '').split('\n');
            parts.forEach(function (part, index) {
                if (index > 0) {
                    runs.push(new docx.TextRun({ break: 1 }));
                }
                const cleaned = part.replace(/[\t ]+/g, ' ');
                if (cleaned.trim()) {
                    runs.push(createTextRun(cleaned, model, {
                        bold: bold,
                        color: color,
                        size: settings.size
                    }));
                }
            });
        }

        function walk(current, bold, color) {
            if (!current) return;
            if (current.nodeType === Node.TEXT_NODE) {
                appendText(current.nodeValue, bold, color);
                return;
            }
            if (current.nodeType !== Node.ELEMENT_NODE) return;
            if (current.tagName === 'BR') {
                runs.push(new docx.TextRun({ break: 1 }));
                return;
            }
            if (current.classList.contains('pipe')) {
                appendText(' ' + current.textContent + ' ', bold, color);
                return;
            }

            const isBold = bold || current.tagName === 'STRONG' || current.tagName === 'B';
            const nextColor = isBold && !settings.color ? (settings.strongColor || model.expColor) : color;
            current.childNodes.forEach(function (child) {
                walk(child, isBold, nextColor);
            });
        }

        walk(node, !!settings.bold, settings.color || model.bodyColor);
        return runs;
    }

    function paragraphFromNode(node, model, options) {
        const settings = options || {};
        return new docx.Paragraph({
            children: runsFromNode(node, model, settings),
            alignment: settings.alignment,
            spacing: settings.spacing || {
                after: model.paragraphAfter,
                line: model.line,
                lineRule: docx.LineRuleType.EXACTLY
            },
            keepNext: !!settings.keepNext
        });
    }

    function listParagraphs(list, model) {
        return Array.from(list.children).filter(function (child) {
            return child.tagName === 'LI';
        }).map(function (item) {
            return new docx.Paragraph({
                children: runsFromNode(item, model, {}),
                bullet: { level: 0 },
                indent: { left: model.bulletIndent, hanging: model.bulletIndent },
                spacing: {
                    after: model.listAfter,
                    line: model.line,
                    lineRule: docx.LineRuleType.EXACTLY
                }
            });
        });
    }

    function inlineListParagraph(list, model) {
        const children = [];
        Array.from(list.children).forEach(function (item, index) {
            if (index > 0) {
                children.push(createTextRun('  ·  ', model, {
                    size: model.bodySize,
                    color: model.timeColor
                }));
            }
            children.push.apply(children, runsFromNode(item, model, {}));
        });

        if (!children.length) {
            children.push.apply(children, runsFromNode(list, model, {}));
        }

        return new docx.Paragraph({
            children: children,
            spacing: {
                after: model.inlineAfter,
                line: model.line,
                lineRule: docx.LineRuleType.EXACTLY
            }
        });
    }

    function noBorders() {
        const border = { style: docx.BorderStyle.NONE, size: 0, color: 'auto' };
        return {
            top: border,
            bottom: border,
            left: border,
            right: border,
            insideHorizontal: border,
            insideVertical: border
        };
    }

    function experienceHeader(title, time, model) {
        if (!time) {
            return paragraphFromNode(title, model, {
                bold: true,
                color: model.expColor,
                size: model.expSize,
                keepNext: true,
                spacing: {
                    after: model.headerAfter,
                    line: model.line,
                    lineRule: docx.LineRuleType.EXACTLY
                }
            });
        }

        const timeWidth = model.timeWidthTwips;
        const titleWidth = model.contentWidthTwips - timeWidth;
        return new docx.Table({
            width: { size: model.contentWidthTwips, type: docx.WidthType.DXA },
            columnWidths: [titleWidth, timeWidth],
            borders: noBorders(),
            rows: [
                new docx.TableRow({
                    children: [
                        new docx.TableCell({
                            width: { size: titleWidth, type: docx.WidthType.DXA },
                            margins: { top: 0, left: 0, bottom: 0, right: 60 },
                            children: [
                                new docx.Paragraph({
                                    children: runsFromNode(title, model, {
                                        bold: true,
                                        color: model.expColor,
                                        size: model.expSize
                                    }),
                                    spacing: {
                                        after: model.headerAfter,
                                        line: model.line,
                                        lineRule: docx.LineRuleType.EXACTLY
                                    },
                                    keepNext: true
                                })
                            ]
                        }),
                        new docx.TableCell({
                            width: { size: timeWidth, type: docx.WidthType.DXA },
                            margins: { top: 0, left: 60, bottom: 0, right: 0 },
                            children: [
                                new docx.Paragraph({
                                    children: [createTextRun(time.textContent.trim(), model, {
                                        size: model.timeSize,
                                        color: model.timeColor
                                    })],
                                    alignment: docx.AlignmentType.RIGHT,
                                    spacing: {
                                        after: model.headerAfter,
                                        line: model.line,
                                        lineRule: docx.LineRuleType.EXACTLY
                                    },
                                    keepNext: true
                                })
                            ]
                        })
                    ]
                })
            ]
        });
    }

    function itemSpacer(model) {
        return new docx.Paragraph({
            children: [],
            spacing: {
                line: 20,
                lineRule: docx.LineRuleType.EXACTLY,
                after: model.itemAfter
            }
        });
    }

    function convertContainer(container, model) {
        const output = [];

        Array.from(container.children).forEach(function (child) {
            if (child.classList.contains('exp-item')) {
                const educationLine = child.querySelector('.edu-line');
                const header = child.querySelector('.exp-header');

                if (educationLine) {
                    output.push(paragraphFromNode(educationLine, model, {
                        bold: true,
                        color: model.expColor,
                        size: model.expSize,
                        keepNext: true
                    }));
                } else if (header) {
                    const title = header.querySelector('.exp-title');
                    const time = header.querySelector('.exp-time');
                    if (title) {
                        output.push(experienceHeader(title, time, model));
                    }
                }

                Array.from(child.children).forEach(function (part) {
                    if (part === header || (part.classList.contains('edu-header') && educationLine)) return;
                    if (part.tagName === 'UL') {
                        output.push.apply(output, listParagraphs(part, model));
                    } else if (part.classList.contains('inline-list')) {
                        output.push(inlineListParagraph(part, model));
                    } else if (part.textContent.trim()) {
                        output.push(paragraphFromNode(part, model, {}));
                    }
                });

                output.push(itemSpacer(model));
                return;
            }

            if (child.tagName === 'UL') {
                output.push.apply(output, listParagraphs(child, model));
            } else if (child.classList.contains('inline-list')) {
                output.push(inlineListParagraph(child, model));
            } else if (child.tagName === 'P') {
                output.push(paragraphFromNode(child, model, {}));
            } else if (child.children.length) {
                output.push.apply(output, convertContainer(child, model));
            } else if (child.textContent.trim()) {
                output.push(paragraphFromNode(child, model, {}));
            }
        });

        return output;
    }

    function sectionHeading(section, model, isFirst) {
        const header = section.querySelector('.section-header');
        if (!header) return null;

        const style = getComputedStyle(header);
        const backgroundImage = style.backgroundImage;
        const backgroundColor = style.backgroundColor;
        let fill = null;

        if (backgroundImage && backgroundImage !== 'none') {
            fill = firstColor(backgroundImage, model.accentColor);
        } else if (!isTransparent(backgroundColor)) {
            fill = normalizeColor(backgroundColor, model.accentColor);
        }

        const color = normalizeColor(style.color, model.sectionColor);
        const paragraphOptions = {
            children: [createTextRun(header.textContent.trim(), model, {
                bold: true,
                color: color,
                size: model.sectionSize
            })],
            spacing: {
                before: isFirst ? 0 : model.sectionBefore,
                after: model.sectionAfter,
                line: Math.max(model.line, pointsToTwips(model.sectionSize * 1.05)),
                lineRule: docx.LineRuleType.EXACTLY
            },
            indent: { left: 80, right: 80 },
            keepNext: true
        };

        if (fill) {
            paragraphOptions.shading = {
                type: docx.ShadingType.CLEAR,
                color: 'auto',
                fill: fill
            };
        } else {
            paragraphOptions.border = {
                bottom: {
                    style: docx.BorderStyle.SINGLE,
                    size: 6,
                    color: color,
                    space: 2
                }
            };
        }

        return new docx.Paragraph(paragraphOptions);
    }

    function basicInfoItems(preview) {
        return Array.from(preview.querySelectorAll('#p-basic-info .info-item')).map(function (item) {
            const label = item.querySelector('.info-label');
            const value = item.querySelector('.info-value');
            return {
                label: label ? label.textContent.trim() : '',
                value: value ? value.textContent.trim() : ''
            };
        }).filter(function (item) {
            return item.label || item.value;
        });
    }

    function infoParagraph(item, model) {
        const children = [];
        if (item.label) {
            children.push(createTextRun(item.label + ' ', model, {
                bold: true,
                color: model.labelColor,
                size: model.basicSize
            }));
        }
        if (item.value) {
            children.push(createTextRun(item.value, model, {
                color: model.valueColor,
                size: model.basicSize
            }));
        }

        return new docx.Paragraph({
            children: children,
            spacing: {
                after: model.infoItemAfter,
                line: model.line,
                lineRule: docx.LineRuleType.EXACTLY
            }
        });
    }

    function loadPhoto(preview) {
        const image = preview.querySelector('#p-photo-container img');
        if (!image || !image.src) return Promise.resolve(null);

        return new Promise(function (resolve, reject) {
            const source = new Image();
            source.onload = function () {
                try {
                    const maxSide = 800;
                    const scale = Math.min(1, maxSide / Math.max(source.naturalWidth, source.naturalHeight));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
                    canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
                    const context = canvas.getContext('2d');
                    if (!context) throw new Error('无法处理证件照');

                    context.fillStyle = '#FFFFFF';
                    context.fillRect(0, 0, canvas.width, canvas.height);
                    context.drawImage(source, 0, 0, canvas.width, canvas.height);

                    const maxWidth = PHOTO_MAX_WIDTH_MM / 25.4 * 96;
                    const maxHeight = PHOTO_MAX_HEIGHT_MM / 25.4 * 96;
                    const wordScale = Math.min(maxWidth / canvas.width, maxHeight / canvas.height);

                    resolve({
                        data: canvas.toDataURL('image/png'),
                        width: Math.max(1, Math.round(canvas.width * wordScale)),
                        height: Math.max(1, Math.round(canvas.height * wordScale))
                    });
                } catch (error) {
                    reject(error);
                }
            };
            source.onerror = function () {
                reject(new Error('证件照读取失败'));
            };
            source.src = image.src;
        });
    }

    function basicInfoTable(items, photo, model) {
        const hasPhoto = !!photo;
        const photoWidth = hasPhoto ? Math.round(PHOTO_CELL_WIDTH_MM / 25.4 * 72 * 20) : 0;
        const infoWidth = Math.round((model.contentWidthTwips - photoWidth) / 2);
        const rowCount = Math.max(1, Math.ceil(items.length / 2));
        const rows = [];

        for (let rowIndex = 0; rowIndex < rowCount; rowIndex++) {
            const first = items[rowIndex * 2];
            const second = items[rowIndex * 2 + 1];
            const cells = [
                new docx.TableCell({
                    width: { size: infoWidth, type: docx.WidthType.DXA },
                    margins: { top: 0, left: 0, bottom: 0, right: 100 },
                    children: [first ? infoParagraph(first, model) : new docx.Paragraph({ children: [] })]
                }),
                new docx.TableCell({
                    width: { size: infoWidth, type: docx.WidthType.DXA },
                    margins: { top: 0, left: 100, bottom: 0, right: hasPhoto ? 100 : 0 },
                    children: [second ? infoParagraph(second, model) : new docx.Paragraph({ children: [] })]
                })
            ];

            if (hasPhoto && rowIndex === 0) {
                cells.push(new docx.TableCell({
                    width: { size: photoWidth, type: docx.WidthType.DXA },
                    rowSpan: rowCount,
                    verticalAlign: docx.VerticalAlign.TOP,
                    margins: { top: 0, left: 60, bottom: 0, right: 0 },
                    children: [
                        new docx.Paragraph({
                            alignment: docx.AlignmentType.RIGHT,
                            spacing: { after: 0, line: 240 },
                            children: [
                                new docx.ImageRun({
                                    data: photo.data,
                                    transformation: {
                                        width: photo.width,
                                        height: photo.height
                                    }
                                })
                            ]
                        })
                    ]
                }));
            }

            rows.push(new docx.TableRow({ children: cells }));
        }

        const columnWidths = hasPhoto ? [infoWidth, infoWidth, photoWidth] : [infoWidth, infoWidth];
        return new docx.Table({
            width: { size: model.contentWidthTwips, type: docx.WidthType.DXA },
            columnWidths: columnWidths,
            borders: noBorders(),
            rows: rows
        });
    }

    function safeFileName(name) {
        return (name || '简历')
            .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 80) || '简历';
    }

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    function notify(message) {
        if (typeof window.showToast === 'function') {
            window.showToast(message);
        }
    }

    function setLoading(button, loading) {
        if (!button) return;
        const text = button.querySelector('#export-word-btn-text');
        button.disabled = loading;
        button.setAttribute('aria-busy', loading ? 'true' : 'false');
        button.classList.toggle('is-loading', loading);
        if (text) text.textContent = loading ? '正在生成...' : '导出 Word';
    }

    async function exportWord() {
        const button = document.getElementById('export-word-btn');
        if (button && button.disabled) return;
        setLoading(button, true);

        try {
            if (!window.docx || !window.docx.Packer) {
                throw new Error('Word 导出组件加载失败，请检查网络后刷新重试');
            }

            const preview = document.getElementById('resume-preview');
            if (!preview) throw new Error('未找到简历预览内容');
            if (typeof window.withFittedLayout !== 'function') {
                throw new Error('简历排版组件加载失败，请刷新重试');
            }

            const nameInput = document.getElementById('name');
            const name = nameInput ? nameInput.value.trim() : '';
            const result = await window.withFittedLayout(async function () {
                const model = createStyleModel(preview);
                const photo = await loadPhoto(preview);
                const infoItems = basicInfoItems(preview);
                const children = [];

                const title = preview.querySelector('.resume-title');
                children.push(new docx.Paragraph({
                    children: [createTextRun(title ? title.textContent.trim() : '个人简历', model, {
                        bold: true,
                        color: model.titleColor,
                        size: model.titleSize
                    })],
                    alignment: docx.AlignmentType.CENTER,
                    spacing: {
                        after: model.titleAfter,
                        line: Math.max(model.line, pointsToTwips(model.titleSize * 1.1)),
                        lineRule: docx.LineRuleType.EXACTLY
                    },
                    keepNext: true
                }));

                if (infoItems.length || photo) {
                    children.push(basicInfoTable(infoItems, photo, model));
                    children.push(new docx.Paragraph({
                        children: [],
                        spacing: {
                            line: 30,
                            lineRule: docx.LineRuleType.EXACTLY,
                            after: model.infoAfter
                        }
                    }));
                }

                const sections = Array.from(preview.querySelectorAll('.resume-section')).filter(isVisible);
                sections.forEach(function (section, index) {
                    const heading = sectionHeading(section, model, index === 0);
                    const body = section.querySelector('.section-body');
                    if (heading) children.push(heading);
                    if (body) children.push.apply(children, convertContainer(body, model));
                });

                const documentFile = new docx.Document({
                    creator: '简历生成器',
                    title: (name || '个人') + '的个人简历',
                    description: '由简历生成器在浏览器本地生成的可编辑 Word 简历',
                    styles: {
                        default: {
                            document: {
                                run: {
                                    font: model.font,
                                    size: pointsToHalfPoints(model.bodySize),
                                    color: model.bodyColor
                                },
                                paragraph: {
                                    spacing: {
                                        line: model.line,
                                        lineRule: docx.LineRuleType.EXACTLY,
                                        after: 0
                                    }
                                }
                            }
                        }
                    },
                    sections: [{
                        properties: {
                            page: {
                                size: {
                                    orientation: docx.PageOrientation.PORTRAIT,
                                    width: Math.round(PAGE_WIDTH_MM / 25.4 * 72 * 20),
                                    height: Math.round(297 / 25.4 * 72 * 20)
                                },
                                margin: model.pageMargin
                            }
                        },
                        children: children
                    }]
                });

                const blob = await docx.Packer.toBlob(documentFile);
                downloadBlob(blob, safeFileName(name) + '_个人求职简历.docx');
            });

            if (!result.fit.fitted) {
                notify('Word 已导出，但内容过多仍可能超出一页');
            } else if (result.fit.compressed) {
                notify('Word 导出成功，已自动压缩到一页！');
            } else {
                notify('Word 导出成功！');
            }
        } catch (error) {
            console.error('[Word 导出失败]', error);
            notify(error && error.message ? error.message : 'Word 导出失败，请重试');
        } finally {
            setLoading(button, false);
        }
    }

    window.exportWord = exportWord;
})();
