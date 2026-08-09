const API_KEY = "4aaf69f11a053f29efeb5530096b8b06";

const CURRENT_API =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_API =
    "https://api.openweathermap.org/data/2.5/forecast";

const GEO_API =
    "https://api.openweathermap.org/geo/1.0/direct";


const cityInput =
    document.getElementById("city-input");

const searchBtn =
    document.getElementById("search-btn");

const locationBtn =
    document.getElementById("location-btn");

const mapBtn =
    document.getElementById("map-btn");

const searchSuggestions =
    document.getElementById("search-suggestions");

const errorMessage =
    document.getElementById("error-message");

const loading =
    document.getElementById("loading");

const cityName =
    document.getElementById("city-name");

const countryName =
    document.getElementById("country-name");

const temperature =
    document.getElementById("temperature");

const feelsLike =
    document.getElementById("feels-like");

const weatherDescription =
    document.getElementById("weather-description");

const weatherIcon =
    document.getElementById("weather-icon");

const humidity =
    document.getElementById("humidity");

const windSpeed =
    document.getElementById("wind-speed");

const pressure =
    document.getElementById("pressure");

const visibility =
    document.getElementById("visibility");

const sunrise =
    document.getElementById("sunrise");

const sunset =
    document.getElementById("sunset");

const localTime =
    document.getElementById("local-time");

const forecastContainer =
    document.getElementById("forecast-container");

const weatherAnalysis =
    document.getElementById("weather-analysis");

const currentDay =
    document.getElementById("current-day");

const currentDate =
    document.getElementById("current-date");

const copyrightYear =
    document.getElementById("copyright-year");


const sunEffect =
    document.getElementById("sun-effect");

const cloudEffect =
    document.getElementById("cloud-effect");

const rainEffect =
    document.getElementById("rain-effect");

const waterEffect =
    document.getElementById("water-effect");

const fogEffect =
    document.getElementById("fog-effect");

const snowEffect =
    document.getElementById("snow-effect");

const lightningEffect =
    document.getElementById("lightning-effect");

const waterDrops =
    document.getElementById("water-drops");

const clearViewBtn =
    document.getElementById("clear-view-btn");


const mapModal =
    document.getElementById("map-modal");

const closeMapBtn =
    document.getElementById("close-map-btn");

const mapSearchInput =
    document.getElementById("map-search-input");

const mapSearchBtn =
    document.getElementById("map-search-btn");

const selectedLocationName =
    document.getElementById(
        "selected-location-name"
    );

const useMapLocationBtn =
    document.getElementById(
        "use-map-location-btn"
    );


let map;

let weatherMarker;

let selectedLatitude = null;

let selectedLongitude = null;

let selectedName = "";

let searchTimer = null;


document.addEventListener(
    "DOMContentLoaded",
    () => {

        copyrightYear.textContent =
            new Date().getFullYear();

        updateDate();

        initializeMap();

        getWeatherByCity("Bengaluru");

    }
);


function updateDate() {

    const now = new Date();

    currentDay.textContent =
        now.toLocaleDateString(
            "en-IN",
            {
                weekday: "long"
            }
        );

    currentDate.textContent =
        now.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );
}


function initializeMap() {

    map = L.map("map").setView(
        [20.5937, 78.9629],
        5
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution:
                "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);


    map.on(
        "click",
        (event) => {

            selectMapLocation(
                event.latlng.lat,
                event.latlng.lng,
                "Selected Location"
            );

        }
    );
}


function openMap() {

    mapModal.classList.add("open");

    setTimeout(
        () => {
            map.invalidateSize();
        },
        200
    );
}


function closeMap() {

    mapModal.classList.remove(
        "open"
    );
}


mapBtn.addEventListener(
    "click",
    openMap
);


closeMapBtn.addEventListener(
    "click",
    closeMap
);


mapModal.addEventListener(
    "click",
    (event) => {

        if (
            event.target === mapModal
        ) {
            closeMap();
        }

    }
);


async function searchLocations(
    query,
    fromMap = false
) {

    if (query.length < 2) {

        if (!fromMap) {
            searchSuggestions.style.display =
                "none";
        }

        return;

    }


    try {

        const response =
            await fetch(
                `${GEO_API}?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`
            );


        if (!response.ok) {
            throw new Error(
                "Location search failed"
            );
        }


        const results =
            await response.json();


        if (fromMap) {

            if (results.length) {

                const result =
                    results[0];

                selectMapLocation(
                    result.lat,
                    result.lon,
                    formatLocationName(result)
                );

            }

            return;

        }


        showSearchResults(
            results
        );

    }
    catch (error) {

        console.error(error);

    }

}


cityInput.addEventListener(
    "input",
    () => {

        clearTimeout(
            searchTimer
        );

        const query =
            cityInput.value.trim();


        if (
            query.length < 2
        ) {

            searchSuggestions.style.display =
                "none";

            return;

        }


        searchTimer =
            setTimeout(
                () => {

                    searchLocations(
                        query
                    );

                },
                500
            );

    }
);


function showSearchResults(
    results
) {

    searchSuggestions.innerHTML =
        "";


    if (!results.length) {

        searchSuggestions.innerHTML =
            `<div class="search-result">
                <strong>No location found</strong>
                <span>Try another city or place</span>
            </div>`;

        searchSuggestions.style.display =
            "block";

        return;

    }


    results.forEach(
        (result) => {

            const item =
                document.createElement(
                    "div"
                );

            item.className =
                "search-result";


            item.innerHTML = `
                <strong>
                    ${escapeHtml(result.name)}
                </strong>

                <span>
                    ${escapeHtml(
                        getLocationDetails(result)
                    )}
                </span>
            `;


            item.addEventListener(
                "click",
                () => {

                    searchSuggestions.style.display =
                        "none";

                    cityInput.value =
                        result.name;

                    getWeatherByCoordinates(
                        Number(result.lat),
                        Number(result.lon)
                    );

                }
            );


            searchSuggestions.appendChild(
                item
            );

        }
    );


    searchSuggestions.style.display =
        "block";
}


document.addEventListener(
    "click",
    (event) => {

        if (
            !event.target.closest(
                ".search-section"
            )
        ) {

            searchSuggestions.style.display =
                "none";

        }

    }
);


searchBtn.addEventListener(
    "click",
    () => {

        const city =
            cityInput.value.trim();


        if (!city) {

            showError(
                "Please enter a city name."
            );

            return;

        }


        searchLocationsAndWeather(
            city
        );

    }
);


cityInput.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Enter"
        ) {

            const city =
                cityInput.value.trim();


            if (!city) {

                showError(
                    "Please enter a city name."
                );

                return;

            }


            searchLocationsAndWeather(
                city
            );

        }

    }
);


async function searchLocationsAndWeather(
    city
) {

    showLoading();

    hideError();

    searchSuggestions.style.display =
        "none";


    try {

        const response =
            await fetch(
                `${GEO_API}?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
            );


        if (!response.ok) {
            throw new Error(
                "Search failed"
            );
        }


        const results =
            await response.json();


        if (!results.length) {

            throw new Error(
                "City not found"
            );

        }


        const result =
            results[0];


        cityInput.value =
            result.name;


        await getWeatherByCoordinates(
            Number(result.lat),
            Number(result.lon)
        );

    }
    catch (error) {

        console.error(error);

        showError(
            "Location not found. Try another city."
        );

    }
    finally {

        hideLoading();

    }

}


async function getWeatherByCity(
    city
) {

    await searchLocationsAndWeather(
        city
    );

}


async function getWeatherByCoordinates(
    latitude,
    longitude
) {

    showLoading();

    hideError();


    try {

        const currentResponse =
            await fetch(
                `${CURRENT_API}?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
            );


        if (!currentResponse.ok) {

            const errorData =
                await currentResponse.json()
                .catch(() => null);

            throw new Error(
                errorData?.message ||
                "Weather request failed"
            );

        }


        const currentData =
            await currentResponse.json();


        const forecastResponse =
            await fetch(
                `${FORECAST_API}?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
            );


        if (!forecastResponse.ok) {
            throw new Error(
                "Forecast request failed"
            );
        }


        const forecastData =
            await forecastResponse.json();


        displayCurrentWeather(
            currentData
        );


        displayForecast(
            forecastData
        );


        updateWeatherAnalysis(
            currentData
        );


        updateWeatherEffects(
            currentData
        );


        updateMapMarker(
            latitude,
            longitude,
            `${currentData.name}, ${currentData.sys.country}`
        );


        cityInput.value =
            currentData.name;

    }
    catch (error) {

        console.error(error);

        showError(
            error.message ||
            "Unable to get weather."
        );

    }
    finally {

        hideLoading();

    }

}


function displayCurrentWeather(
    data
) {

    const weather =
        data.weather[0];


    cityName.textContent =
        data.name;


    countryName.textContent =
        data.sys.country;


    temperature.textContent =
        Math.round(
            data.main.temp
        );


    feelsLike.textContent =
        `${Math.round(
            data.main.feels_like
        )}°C`;


    weatherDescription.textContent =
        weather.description;


    weatherIcon.textContent =
        getWeatherEmoji(
            weather.id,
            weather.icon
        );


    humidity.textContent =
        `${data.main.humidity}%`;


    windSpeed.textContent =
        `${(
            data.wind.speed * 3.6
        ).toFixed(1)} km/h`;


    pressure.textContent =
        `${data.main.pressure} hPa`;


    visibility.textContent =
        data.visibility
            ? `${(
                data.visibility / 1000
            ).toFixed(1)} km`
            : "N/A";


    sunrise.textContent =
        formatTime(
            data.sys.sunrise,
            data.timezone
        );


    sunset.textContent =
        formatTime(
            data.sys.sunset,
            data.timezone
        );


    localTime.textContent =
        formatTime(
            Math.floor(
                Date.now() / 1000
            ),
            data.timezone
        );


    document.title =
        `${data.name} Weather | WeatherWave`;

}


function getWeatherEmoji(
    id,
    icon
) {

    if (
        id >= 200 &&
        id < 300
    ) {
        return "⛈️";
    }


    if (
        id >= 300 &&
        id < 400
    ) {
        return "🌦️";
    }


    if (
        id >= 500 &&
        id < 600
    ) {

        return id >= 502
            ? "🌧️"
            : "🌦️";

    }


    if (
        id >= 600 &&
        id < 700
    ) {
        return "❄️";
    }


    if (
        id >= 700 &&
        id < 800
    ) {
        return "🌫️";
    }


    if (id === 800) {

        return icon &&
            icon.endsWith("n")
            ? "🌙"
            : "☀️";

    }


    if (id === 801) {
        return "🌤️";
    }


    if (id === 802) {
        return "⛅";
    }


    if (
        id >= 803 &&
        id < 900
    ) {
        return "☁️";
    }


    return "🌤️";
}


function formatTime(
    timestamp,
    timezone
) {

    const date =
        new Date(
            (
                timestamp +
                timezone
            ) * 1000
        );


    let hours =
        date.getUTCHours();


    const minutes =
        date.getUTCMinutes();


    const period =
        hours >= 12
            ? "PM"
            : "AM";


    hours =
        hours % 12 || 12;


    return `${hours}:${String(
        minutes
    ).padStart(2, "0")} ${period}`;
}


function displayForecast(
    data
) {

    forecastContainer.innerHTML =
        "";


    const days =
        groupForecast(
            data.list
        );


    days
        .slice(0, 5)
        .forEach(
            (day) => {

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "forecast-card";


                card.innerHTML = `
                    <div class="forecast-day">
                        ${formatForecastDay(
                            day.date
                        )}
                    </div>

                    <div class="forecast-icon">
                        ${getWeatherEmoji(
                            day.weather.id,
                            day.weather.icon
                        )}
                    </div>

                    <div class="forecast-temp">
                        ${Math.round(
                            day.maxTemp
                        )}°C
                    </div>

                    <div class="forecast-low">
                        Low ${Math.round(
                            day.minTemp
                        )}°C
                    </div>

                    <div class="forecast-condition">
                        ${escapeHtml(
                            day.weather.description
                        )}
                    </div>
                `;


                forecastContainer.appendChild(
                    card
                );

            }
        );

}


function groupForecast(
    list
) {

    const groups = {};


    list.forEach(
        (item) => {

            const date =
                item.dt_txt.split(
                    " "
                )[0];


            if (!groups[date]) {
                groups[date] = [];
            }


            groups[date].push(
                item
            );

        }
    );


    return Object.keys(
        groups
    ).map(
        (date) => {

            const items =
                groups[date];


            const temperatures =
                items.map(
                    item =>
                        item.main.temp
                );


            const selected =
                items.reduce(
                    (
                        closest,
                        current
                    ) => {

                        const currentHour =
                            Number(
                                current.dt_txt
                                    .split(" ")[1]
                                    .split(":")[0]
                            );


                        const closestHour =
                            Number(
                                closest.dt_txt
                                    .split(" ")[1]
                                    .split(":")[0]
                            );


                        return Math.abs(
                            currentHour - 12
                        ) <
                        Math.abs(
                            closestHour - 12
                        )
                            ? current
                            : closest;

                    }
                );


            return {
                date: date,

                maxTemp:
                    Math.max(
                        ...temperatures
                    ),

                minTemp:
                    Math.min(
                        ...temperatures
                    ),

                weather:
                    selected.weather[0]
            };

        }
    );
}


function formatForecastDay(
    dateString
) {

    const date =
        new Date(
            `${dateString}T12:00:00`
        );


    return date.toLocaleDateString(
        "en-IN",
        {
            weekday: "short"
        }
    );
}


function updateWeatherAnalysis(
    data
) {

    const temp =
        Math.round(
            data.main.temp
        );

    const humidityValue =
        data.main.humidity;

    const condition =
        data.weather[0].main;

    const description =
        data.weather[0].description;


    let message;


    if (
        condition === "Rain"
    ) {

        message =
            `Rain is currently affecting ${
                data.name
            }. Carry an umbrella and be careful on wet roads. Current temperature is ${
                temp
            }°C with ${
                humidityValue
            }% humidity.`;

    }
    else if (
        condition === "Clouds"
    ) {

        message =
            `The sky over ${
                data.name
            } is ${
                description
            }. The temperature is ${
                temp
            }°C with ${
                humidityValue
            }% humidity. Conditions may feel comfortable but keep an eye on changing clouds.`;

    }
    else if (
        condition === "Clear"
    ) {

        message =
            `Clear conditions are currently reported in ${
                data.name
            }. The temperature is ${
                temp
            }°C. Stay hydrated and consider sun protection if you are outdoors for a long period.`;

    }
    else if (
        condition === "Thunderstorm"
    ) {

        message =
            `Thunderstorm conditions are being reported in ${
                data.name
            }. Avoid exposed outdoor areas and watch for rapidly changing conditions. Current temperature is ${
                temp
            }°C.`;

    }
    else if (
        condition === "Snow"
    ) {

        message =
            `Snow is currently reported in ${
                data.name
            }. Roads and outdoor surfaces may become slippery. Current temperature is ${
                temp
            }°C.`;

    }
    else {

        message =
            `Current conditions in ${
                data.name
            } are ${
                description
            }. The temperature is ${
                temp
            }°C with ${
                humidityValue
            }% humidity.`;

    }


    weatherAnalysis.textContent =
        message;
}


function updateWeatherEffects(
    data
) {

    removeEffects();


    const weather =
        data.weather[0];


    const id =
        weather.id;


    const main =
        weather.main;


    const icon =
        weather.icon;


    if (
        main === "Clear"
    ) {

        if (
            icon.endsWith("n")
        ) {

            document.body.classList.add(
                "night"
            );

        }
        else {

            sunEffect.classList.add(
                "active"
            );

        }

        return;
    }


    if (
        id >= 200 &&
        id < 300
    ) {

        rainEffect.classList.add(
            "active"
        );

        lightningEffect.classList.add(
            "active"
        );

        return;
    }


    if (
        main === "Rain"
    ) {

        if (
            isHeavyRain(data)
        ) {

            rainEffect.classList.add(
                "active"
            );

            waterEffect.classList.add(
                "active"
            );

            createWaterDrops();

        }
        else {

            rainEffect.classList.add(
                "active"
            );

        }

        return;
    }


    if (
        main === "Drizzle"
    ) {

        rainEffect.classList.add(
            "active"
        );

        return;
    }


    if (
        main === "Clouds"
    ) {

        cloudEffect.classList.add(
            "active"
        );

        return;
    }


    if (
        main === "Snow"
    ) {

        snowEffect.classList.add(
            "active"
        );

        return;
    }


    if (
        main === "Mist" ||
        main === "Fog" ||
        main === "Haze"
    ) {

        fogEffect.classList.add(
            "active"
        );

    }
}


function isHeavyRain(
    data
) {

    const id =
        data.weather[0].id;


    if (
        id === 502 ||
        id === 503 ||
        id === 504 ||
        id === 522 ||
        id === 531
    ) {

        return true;

    }


    const rainOneHour =
        data.rain?.["1h"] || 0;


    const rainThreeHours =
        data.rain?.["3h"] || 0;


    return (
        rainOneHour >= 7.5 ||
        rainThreeHours >= 15
    );
}


function removeEffects() {

    [
        sunEffect,
        cloudEffect,
        rainEffect,
        waterEffect,
        fogEffect,
        snowEffect,
        lightningEffect
    ].forEach(
        (effect) => {

            effect.classList.remove(
                "active"
            );

        }
    );


    document.body.classList.remove(
        "night"
    );


    document.body.classList.remove(
        "clear-view"
    );


    waterDrops.innerHTML =
        "";
}


function createWaterDrops() {

    waterDrops.innerHTML =
        "";


    for (
        let i = 0;
        i < 45;
        i++
    ) {

        const drop =
            document.createElement(
                "div"
            );


        drop.className =
            "water-drop";


        const size =
            15 +
            Math.random() * 35;


        drop.style.left =
            `${Math.random() * 100}%`;


        drop.style.width =
            `${size}px`;


        drop.style.height =
            `${size * 1.7}px`;


        drop.style.animationDuration =
            `${2 + Math.random() * 5}s`;


        drop.style.animationDelay =
            `${Math.random() * 5}s`;


        waterDrops.appendChild(
            drop
        );

    }
}


clearViewBtn.addEventListener(
    "click",
    () => {

        document.body.classList.add(
            "clear-view"
        );

    }
);


function selectMapLocation(
    latitude,
    longitude,
    name
) {

    selectedLatitude =
        latitude;

    selectedLongitude =
        longitude;

    selectedName =
        name;


    selectedLocationName.textContent =
        name;


    useMapLocationBtn.disabled =
        false;


    updateMapMarker(
        latitude,
        longitude,
        name
    );

}


function updateMapMarker(
    latitude,
    longitude,
    name
) {

    if (
        weatherMarker
    ) {

        map.removeLayer(
            weatherMarker
        );

    }


    weatherMarker =
        L.marker(
            [
                latitude,
                longitude
            ]
        )
        .addTo(map)
        .bindPopup(
            `<strong>${escapeHtml(
                name
            )}</strong>`
        );


    map.setView(
        [
            latitude,
            longitude
        ],
        11,
        {
            animate: true
        }
    );
}


useMapLocationBtn.addEventListener(
    "click",
    async () => {

        if (
            selectedLatitude === null
        ) {
            return;
        }


        closeMap();


        await getWeatherByCoordinates(
            selectedLatitude,
            selectedLongitude
        );

    }
);


mapSearchBtn.addEventListener(
    "click",
    () => {

        const query =
            mapSearchInput.value.trim();


        if (!query) {
            return;
        }


        searchLocations(
            query,
            true
        );

    }
);


mapSearchInput.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Enter"
        ) {

            mapSearchBtn.click();

        }

    }
);


locationBtn.addEventListener(
    "click",
    () => {

        if (
            !navigator.geolocation
        ) {

            showError(
                "Your browser does not support location services."
            );

            return;

        }


        showLoading();

        hideError();


        navigator.geolocation.getCurrentPosition(
            async (position) => {

                await getWeatherByCoordinates(
                    position.coords.latitude,
                    position.coords.longitude
                );

            },
            () => {

                hideLoading();

                showError(
                    "Location permission was denied."
                );

            }
        );

    }
);


function formatLocationName(
    result
) {

    const parts = [
        result.name,
        result.state,
        result.country
    ].filter(Boolean);


    return parts.join(
        ", "
    );
}


function getLocationDetails(
    result
) {

    return [
        result.state,
        result.country
    ]
        .filter(Boolean)
        .join(", ");
}


function escapeHtml(
    value
) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


function showLoading() {

    loading.style.display =
        "flex";
}


function hideLoading() {

    loading.style.display =
        "none";
}


function showError(
    message
) {

    errorMessage.style.display =
        "flex";


    errorMessage.querySelector(
        "p"
    ).textContent =
        message;
}


function hideError() {

    errorMessage.style.display =
        "none";
}