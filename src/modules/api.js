export async function checkWeatherAdvisory(cityName) {
  const advisory = document.getElementById("weatherAdvisory");
  if (!advisory) return;

  advisory.classList.remove("warning", "ok");
  const city = cityName.trim();
  if (!city) {
    advisory.textContent = "Enter a city to check local weather conditions.";
    return;
  }

  try {
    advisory.textContent = `Finding ${city}...`;
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
    );
    if (!geoResponse.ok) {
      throw new Error(
        `Geocoding API request failed with status ${geoResponse.status}`,
      );
    }

    const geoData = await geoResponse.json();
    const location = geoData.results?.[0];
    if (!location) {
      advisory.textContent = `No location found for "${city}". Check the spelling and try again.`;
      return;
    }

    advisory.textContent = `Checking weather in ${location.name}...`;
    const weatherParams = new URLSearchParams({
      latitude: location.latitude,
      longitude: location.longitude,
      current: "temperature_2m,relative_humidity_2m",
    });
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?${weatherParams}`,
    );
    if (!weatherResponse.ok) {
      throw new Error(
        `Weather API request failed with status ${weatherResponse.status}`,
      );
    }

    const data = await weatherResponse.json();
    const humidity = data.current?.relative_humidity_2m;
    const temperature = data.current?.temperature_2m;
    if (!Number.isFinite(humidity) || !Number.isFinite(temperature)) {
      throw new Error("Weather API returned invalid current conditions");
    }

    if (humidity > 80) {
      advisory.classList.add("warning");
      advisory.textContent = `${location.name}: high humidity (${humidity}%); exterior painting is not recommended right now.`;
      return;
    }

    advisory.classList.add("ok");
    advisory.textContent = `${location.name}: good conditions at ${temperature}°C with ${humidity}% humidity.`;
  } catch {
    advisory.textContent =
      "Weather conditions are unavailable. Check your connection and try again.";
  }
}

export async function suggestColors() {
  const colorInput = document.getElementById("qColor");
  const swatches = document.getElementById("colorSwatches");
  const status = document.getElementById("colorSuggestionStatus");
  const selectedColorName = document.getElementById("selectedColorName");
  const button = document.getElementById("suggestColorsBtn");
  if (!colorInput || !swatches || !status || !selectedColorName || !button)
    return;

  const hexCode = colorInput.value;
  if (!/^#[\da-f]{6}$/i.test(hexCode)) {
    status.textContent = "Choose a valid six-digit hex color.";
    return;
  }

  button.disabled = true;
  swatches.replaceChildren();
  selectedColorName.textContent = "";
  status.textContent = "Loading color suggestions...";

  try {
    const cleanHex = hexCode.slice(1);
    const [idResponse, schemeResponse] = await Promise.all([
      fetch(`https://www.thecolorapi.com/id?hex=${cleanHex}`),
      fetch(
        `https://www.thecolorapi.com/scheme?hex=${cleanHex}&mode=analogic&count=3`,
      ),
    ]);
    if (!idResponse.ok || !schemeResponse.ok) {
      throw new Error(
        `Color API request failed with status ${idResponse.status}/${schemeResponse.status}`,
      );
    }

    const [idData, schemeData] = await Promise.all([
      idResponse.json(),
      schemeResponse.json(),
    ]);
    if (typeof idData.name?.value !== "string") {
      throw new Error("Color API returned an invalid color name");
    }
    if (!Array.isArray(schemeData.colors) || schemeData.colors.length === 0) {
      throw new Error("Color API returned no color suggestions");
    }

    selectedColorName.textContent = `Selected color: ${idData.name.value} (${hexCode})`;
    const fragment = document.createDocumentFragment();
    schemeData.colors.forEach((color) => {
      const hex = color.hex.value;
      const name = color.name.value;
      if (!/^#[\da-f]{6}$/i.test(hex) || typeof name !== "string") {
        throw new Error("Color API returned an invalid color suggestion");
      }

      const suggestion = document.createElement("div");
      suggestion.className = "color-suggestion";

      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.backgroundColor = hex;
      swatch.setAttribute("aria-label", `${name}, ${hex}`);

      const label = document.createElement("span");
      label.className = "color-suggestion-name";
      label.textContent = `${name} (${hex})`;

      suggestion.append(swatch, label);
      fragment.append(suggestion);
    });

    swatches.replaceChildren(fragment);
    status.textContent = "Color suggestions updated.";
  } catch {
    status.textContent =
      "Could not load color suggestions. Please check your connection and try again.";
  } finally {
    button.disabled = false;
  }
}
