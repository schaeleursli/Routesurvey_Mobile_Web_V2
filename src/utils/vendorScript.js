// The vendor browser distributions are already compiled. Share one same-origin
// request across mounts and let a later mount retry after a network failure.
const scripts = new Map();

export function loadVendorScript(path) {
    const url = new URL(path, window.location.href);
    if (url.origin !== window.location.origin) throw new Error('Expected a local vendor asset');
    if (!scripts.has(url.href)) {
        const script = document.createElement('script');
        const loaded = new Promise((resolve, reject) => {
            script.onload = () => resolve();
            script.onerror = () => {
                scripts.delete(url.href);
                script.remove();
                reject(new Error('Could not load ' + url.pathname));
            };
        });
        scripts.set(url.href, loaded);
        script.src = url.href;
        document.head.appendChild(script);
    }
    return scripts.get(url.href);
}
