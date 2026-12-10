export function suggestColors() {
    const swatches = document.getElementById('colorSwatches');
    if (!swatches) return;
    const schemes = [
        ['#0F4C5C', '#F4A261', '#FDF6EC'],
        ['#D9E4DD', '#A8D5BA', '#2B2B2B'],
        ['#E8D8C3', '#B56576', '#355070'],
    ];
    const scheme = schemes[Math.floor(Math.random() * schemes.length)];
    swatches.innerHTML = scheme.map(color =>
        `<span class="swatch" title="${color}" style="background:${color};display:inline-block;width:48px;height:48px;border-radius:8px;margin-right:.5rem;"></span>`
    ).join('');
}
