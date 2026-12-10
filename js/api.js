// External API integrations: Open-Meteo (weather advisory) and
// TheColorAPI (color scheme suggestions).

async function fetchWeatherAdvisory() {
    const el = document.getElementById('weatherAdvisory');
    el.innerHTML = 'Fetching weather advisory...';
    el.className = 'advisory';
    try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=-17.83&longitude=31.05&current=temperature_2m,relative_humidity_2m');
        const data = await res.json();
        const temp = data.current.temperature_2m;
        const humidity = data.current.relative_humidity_2m;

        let msg = `Current conditions in Harare: ${temp}°C, ${humidity}% humidity. `;
        if (humidity > 80 || temp < 10 || temp > 35) {
            msg += '⚠️ Conditions may be unsuitable for exterior painting. Consider waiting for better weather.';
            el.className = 'advisory warning';
        } else {
            msg += '✅ Conditions look suitable for exterior painting.';
            el.className = 'advisory ok';
        }
        el.textContent = msg;
    } catch (e) {
        el.textContent = 'Could not fetch weather data. Please check conditions locally.';
        el.className = 'advisory';
    }
}

async function suggestColors() {
    const el = document.getElementById('colorSwatches');
    el.innerHTML = 'Loading...';
    try {
        const res = await fetch('https://www.thecolorapi.com/scheme?hex=0F4C5C&mode=analogic&count=5');
        const data = await res.json();
        el.innerHTML = data.colors.map(c =>
            `<div class="swatch" style="background:${c.hex.value}" title="${c.name.value} ${c.hex.value}"></div>`
        ).join('');
    } catch (e) {
        el.innerHTML = '<p>Could not fetch colors.</p>';
    }
}