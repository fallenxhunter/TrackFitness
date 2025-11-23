export const theme = {
    colors: {
        primary: '#007AFF', // Electric Blue-ish
        background: '#FFFFFF',
        surface: '#F2F2F7',
        text: '#000000',
        textSecondary: '#8E8E93',
        border: '#C7C7CC',
        success: '#34C759',
        danger: '#FF3B30',
        error: '#FF3B30',
        warning: '#FF9500',
    },
    spacing: {
        xs: 4,
        s: 8,
        m: 16,
        l: 24,
        xl: 32,
    },
    typography: {
        h1: { fontSize: 32, fontWeight: '700' as const },
        h2: { fontSize: 24, fontWeight: '600' as const },
        h3: { fontSize: 20, fontWeight: '600' as const },
        body: { fontSize: 16, fontWeight: '400' as const },
        caption: { fontSize: 12, fontWeight: '400' as const },
    },
    borderRadius: {
        s: 4,
        m: 8,
        l: 12,
        xl: 20,
    },
};
