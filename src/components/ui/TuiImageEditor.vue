<template>
    <div class="tui-image-editor-wrapper">
        <p v-if="loadError" role="alert">Unable to load the image editor. Close and reopen to retry.</p>
        <div v-else ref="host" class="tui-image-editor-wrapper"></div>
    </div>
</template>

<script setup>
import { paint } from '@/design-system/paint';
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';
import 'tui-color-picker/dist/tui-color-picker.css';
import 'tui-image-editor/dist/tui-image-editor.css';
import pickerUrl from 'tui-color-picker/dist/tui-color-picker.min.js?url';
import editorUrl from 'tui-image-editor/dist/tui-image-editor.min.js?url';
import { loadVendorScript } from '@/utils/vendorScript';

const props = defineProps({
    imageUrl: {
        type: String,
        required: true
    },
    width: {
        type: Number,
        default: 1200
    },
    height: {
        type: Number,
        default: 800
    }
});

const emit = defineEmits(['ready', 'change']);

const host = ref(null);
const loadError = ref(false);
let editor;

// Detect current app theme
const isDarkMode = computed(() => {
    const html = document.documentElement;
    return html.getAttribute('data-bs-theme') === 'dark';
});

// Get theme colors based on app theme
const getThemeColors = () => {
    if (isDarkMode.value) {
        // Dark theme - matching app dark mode
        return {
            'common.bi.image': 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',
            'common.bisize.width': '251px',
            'common.bisize.height': '21px',
            'common.backgroundImage': 'none',
            'common.backgroundColor': paint.gray882,
            'common.border': '0px',

            // header
            'header.backgroundImage': 'none',
            'header.backgroundColor': paint.blue825,
            'header.border': '0px',

            // load button (hidden but styled)
            'loadButton.backgroundColor': paint.white,
            'loadButton.border': `1px solid ${paint.slate90}`,
            'loadButton.color': paint.blue831,
            'loadButton.fontFamily': "'Noto Sans', sans-serif",
            'loadButton.fontSize': '12px',

            // download button - using accent color
            'downloadButton.backgroundColor': paint.routeBlue,
            'downloadButton.border': `1px solid ${paint.routeBlue}`,
            'downloadButton.color': paint.whiteShort,
            'downloadButton.fontFamily': "'Noto Sans', sans-serif",
            'downloadButton.fontSize': '12px',

            // main icons
            'menu.normalIcon.color': paint.gray459,
            'menu.activeIcon.color': paint.gray86,
            'menu.disabledIcon.color': paint.gray737,
            'menu.hoverIcon.color': paint.gray86,

            // submenu icons
            'submenu.normalIcon.color': paint.gray459,
            'submenu.activeIcon.color': paint.gray86,

            'menu.iconSize.width': '24px',
            'menu.iconSize.height': '24px',

            'submenu.iconSize.width': '32px',
            'submenu.iconSize.height': '32px',

            // submenu primary color
            'submenu.backgroundColor': paint.gray882,
            'submenu.partition.color': paint.gray765,

            // submenu labels
            'submenu.normalLabel.color': paint.gray459,
            'submenu.normalLabel.fontWeight': 'lighter',
            'submenu.activeLabel.color': paint.whiteShort,
            'submenu.activeLabel.fontWeight': 'lighter',

            // checkbox style
            'checkbox.border': '0px',
            'checkbox.backgroundColor': paint.whiteShort,

            // range style
            'range.pointer.color': paint.whiteShort,
            'range.bar.color': paint.gray600,
            'range.subbar.color': paint.gray180,

            'range.disabledPointer.color': paint.gray745,
            'range.disabledBar.color': paint.gray843,
            'range.disabledSubbar.color': paint.gray745,

            'range.value.color': paint.whiteShort,
            'range.value.fontWeight': 'lighter',
            'range.value.fontSize': '11px',
            'range.value.border': `1px solid ${paint.gray792}`,
            'range.value.backgroundColor': paint.gray918,
            'range.title.color': paint.whiteShort,
            'range.title.fontWeight': 'lighter',

            // colorpicker style
            'colorpicker.button.border': `1px solid ${paint.gray882}`,
            'colorpicker.title.color': paint.whiteShort,
        };
    } else {
        // Light theme - matching app light mode
        return {
            'common.bi.image': 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=',
            'common.bisize.width': '251px',
            'common.bisize.height': '21px',
            'common.backgroundImage': 'none',
            'common.backgroundColor': paint.slate20,
            'common.border': '0px',

            // header
            'header.backgroundImage': 'none',
            'header.backgroundColor': paint.white,
            'header.border': '0px',

            // load button (hidden but styled)
            'loadButton.backgroundColor': paint.white,
            'loadButton.border': `1px solid ${paint.slate90}`,
            'loadButton.color': paint.blue831,
            'loadButton.fontFamily': "'Noto Sans', sans-serif",
            'loadButton.fontSize': '12px',

            // download button - using accent color
            'downloadButton.backgroundColor': paint.routeBlue,
            'downloadButton.border': `1px solid ${paint.routeBlue}`,
            'downloadButton.color': paint.whiteShort,
            'downloadButton.fontFamily': "'Noto Sans', sans-serif",
            'downloadButton.fontSize': '12px',

            // main icons
            'menu.normalIcon.color': paint.slate539,
            'menu.activeIcon.color': paint.blue831,
            'menu.disabledIcon.color': paint.slate351,
            'menu.hoverIcon.color': paint.blue831,

            // submenu icons
            'submenu.normalIcon.color': paint.slate539,
            'submenu.activeIcon.color': paint.blue831,

            'menu.iconSize.width': '24px',
            'menu.iconSize.height': '24px',

            'submenu.iconSize.width': '32px',
            'submenu.iconSize.height': '32px',

            // submenu primary color
            'submenu.backgroundColor': paint.white,
            'submenu.partition.color': paint.slate90,

            // submenu labels
            'submenu.normalLabel.color': paint.slate539,
            'submenu.normalLabel.fontWeight': 'normal',
            'submenu.activeLabel.color': paint.blue831,
            'submenu.activeLabel.fontWeight': '500',

            // checkbox style
            'checkbox.border': `1px solid ${paint.slate90}`,
            'checkbox.backgroundColor': paint.white,

            // range style
            'range.pointer.color': paint.routeBlue,
            'range.bar.color': paint.slate90,
            'range.subbar.color': paint.routeBlue,

            'range.disabledPointer.color': paint.slate351,
            'range.disabledBar.color': paint.slate39,
            'range.disabledSubbar.color': paint.slate351,

            'range.value.color': paint.blue831,
            'range.value.fontWeight': 'normal',
            'range.value.fontSize': '11px',
            'range.value.border': `1px solid ${paint.slate90}`,
            'range.value.backgroundColor': paint.white,
            'range.title.color': paint.blue831,
            'range.title.fontWeight': 'normal',

            // colorpicker style
            'colorpicker.button.border': `1px solid ${paint.slate90}`,
            'colorpicker.title.color': paint.blue831,
        };
    }
};

// Editor options - minimal configuration
const editorOptions = computed(() => {
    return {
        includeUI: {
            loadImage: {
                path: props.imageUrl,
                name: 'Screenshot'
            },
            theme: getThemeColors(),
            menu: ['crop', 'flip', 'rotate', 'draw', 'shape', 'icon', 'text', 'mask', 'filter'],
            initMenu: 'draw',
            uiSize: {
                width: '100%',
                height: '700px'
            },
            menuBarPosition: 'bottom'
        },
        cssMaxWidth: 700,
        cssMaxHeight: 500,
        selectionStyle: {
            cornerSize: 20,
            rotatingPointOffset: 70
        }
    };
});

onMounted(async () => {
    try {
        await loadVendorScript(pickerUrl);
        await loadVendorScript(editorUrl);
        if (!host.value) return;
        editor = new window.tui.ImageEditor(host.value, { ...editorOptions.value, usageStatistics: false });
        for (const name of ['addText', 'objectMoved', 'objectScaled', 'objectActivated', 'undoStackChanged', 'redoStackChanged']) {
            editor.on(name, () => emit('change'));
        }
        emit('ready');
    } catch {
        loadError.value = true;
    }
});
onBeforeUnmount(() => {
    editor?.destroy();
    editor = null;
});

// Expose methods
const getImageDataURL = () => {
    if (!editor) return null;
    try {
        return editor.toDataURL();
    } catch (error) {
        console.error('Error getting image data URL:', error);
        return null;
    }
};

const getImageBlob = async () => {
    const dataURL = getImageDataURL();
    if (!dataURL) return null;

    try {
        const [header, encoded] = dataURL.split(',');
        const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
        return new Blob([bytes], { type: header.slice(5).split(';')[0] });
    } catch (error) {
        console.error('Error converting to blob:', error);
        return null;
    }
};

defineExpose({
    getImageDataURL,
    getImageBlob
});
</script>

<style scoped>
.tui-image-editor-wrapper {
    width: 100%;
    height: 100%;
}

.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons),
.tui-image-editor-wrapper :deep(.tui-image-editor-header-logo) {
    display: none;
}

/* Hide load button */
.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons .tui-image-editor-load-btn),
.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons button[title*="Load"]),
.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons button[title*="load"]) {
    display: none !important;
    visibility: hidden !important;
}

/* Style download button to match design guidelines */
.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons .tui-image-editor-download-btn),
.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons button[title*="Download"]),
.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons button[title*="download"]) {
    background: var(--accent, var(--palette-route-blue)) !important;
    color: var(--palette-white) !important;
    border: none !important;
    border-radius: var(--radius-md, var(--radius-sm)) !important;
    padding: var(--spacing-sm, var(--spacing-sm)) var(--spacing-md, var(--spacing-md)) !important;
    font-weight: var(--font-weight-medium, 500) !important;
    transition: var(--motion-all-200ms) !important;
}

.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons .tui-image-editor-download-btn:hover),
.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons button[title*="Download"]:hover),
.tui-image-editor-wrapper :deep(.tui-image-editor-header-buttons button[title*="download"]:hover) {
    background: var(--accent-hover, var(--palette-sky-606)) !important;
}

/* Style toolbar/menu to match app theme */
.tui-image-editor-wrapper :deep(.tui-image-editor-menu) {
    background: var(--bg-surface, var(--palette-white)) !important;
    border-bottom: 1px solid var(--border, var(--palette-slate-90)) !important;
}

/* Dark mode toolbar */
[data-bs-theme="dark"] .tui-image-editor-wrapper :deep(.tui-image-editor-menu) {
    background: var(--bg-surface, var(--palette-blue-825)) !important;
    border-bottom: 1px solid var(--border, var(--palette-slate-655)) !important;
}

/* Menu items */
.tui-image-editor-wrapper :deep(.tui-image-editor-menu-item) {
    color: var(--text-secondary, var(--palette-slate-539)) !important;
}

[data-bs-theme="dark"] .tui-image-editor-wrapper :deep(.tui-image-editor-menu-item) {
    color: var(--text-secondary, var(--palette-slate-349)) !important;
}

/* Active menu item */
.tui-image-editor-wrapper :deep(.tui-image-editor-menu-item.active) {
    color: var(--text-primary, var(--palette-blue-831)) !important;
}

[data-bs-theme="dark"] .tui-image-editor-wrapper :deep(.tui-image-editor-menu-item.active) {
    color: var(--text-primary, var(--palette-blue-20)) !important;
}

/* Menu item hover */
.tui-image-editor-wrapper :deep(.tui-image-editor-menu-item:hover) {
    background: var(--bg-elevated, var(--palette-slate-39)) !important;
    color: var(--text-primary, var(--palette-blue-831)) !important;
}

[data-bs-theme="dark"] .tui-image-editor-wrapper :deep(.tui-image-editor-menu-item:hover) {
    background: var(--bg-elevated, var(--palette-blue-733)) !important;
    color: var(--text-primary, var(--palette-blue-20)) !important;
}
</style>
