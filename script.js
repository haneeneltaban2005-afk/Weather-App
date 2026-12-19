const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const historyList = document.getElementById("historyList");

let recentSearches = JSON.parse(
    localStorage.getItem("recentSearches")
) || [];

function displayHistory() {
    historyList.innerHTML = "";

    recentSearches.forEach(city => {
        const item = document.createElement("span");
        item.className = "history-item";
        item.textContent = city;

        item.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });

        historyList.appendChild(item);
    });
}

function saveCity(city) {
    recentSearches = recentSearches.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    recentSearches.unshift(city);
    recentSearches = recentSearches.slice(0, 5);

    localStorage.setItem(
        "recentSearches",
        JSON.stringify(recentSearches)
    );

    displayHistory();
}

async function getWeather(city) {
    if (!city.trim()) {
        weatherResult.innerHTML =
            '<p class="error">يرجى كتابة اسم المدينة أولاً</p>';
        return;
    }

    weatherResult.innerHTML = "<p>جاري البحث...</p>";

    try {
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`
        );

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("لم يتم العثور على المدينة");
        }

        const location = geoData.results[0];

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m&timezone=auto`
        );

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        const country = location.country || "";

        weatherResult.innerHTML = `
            <div class="weather-card">
                <h2>${location.name}${country ? ", " + country : ""}</h2>

                <div class="temperature">
                    ${current.temperature_2m}°C
                </div>

                <p>🌡️ درجة الحرارة الحالية</p>

                <div class="weather-details">
                    <p>💧 الرطوبة: ${current.relative_humidity_2m}%</p>
                    <p>🌬️ سرعة الرياح: ${current.wind_speed_10m} كم/ساعة</p>
                    <p>🌡️ الحرارة المحسوسة: ${current.apparent_temperature}°C</p>
                </div>
            </div>
        `;

        saveCity(location.name);

    } catch (error) {
        weatherResult.innerHTML =
            `<p class="error">${error.message}</p>`;
    }
}

searchBtn.addEventListener("click", () => {
    getWeather(cityInput.value);
});

cityInput.addEventListener("keypress", event => {
    if (event.key === "Enter") {
        getWeather(cityInput.value);
    }
});

displayHistory();