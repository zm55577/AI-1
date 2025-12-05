const WeatherApp = class {
    constructor(apiKey, resultBlockSelector) {
        this.apiKey = apiKey;
        this.resultsBlock = document.querySelector(resultBlockSelector);

        this.currentWeatherLink =
            `https://api.openweathermap.org/data/2.5/weather?q={query}&appid=${apiKey}&units=metric`;

        this.forecastLink =
            `https://api.openweathermap.org/data/2.5/forecast?q={query}&appid=${apiKey}&units=metric`;

        this.currentWeather = null;
        this.forecast = null;
    }

    getCurrentWeather(query) {
        const url = this.currentWeatherLink.replace("{query}", query);
        const xhr = new XMLHttpRequest();

        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    this.currentWeather = JSON.parse(xhr.responseText);
                    console.log("Current weather response:", this.currentWeather);
                } else {
                    this.currentWeather = { error: true };
                    console.log("Current weather ERROR:", xhr.status);
                }
                this.tryDrawWeather();
            }
        };

        xhr.open("GET", url, true);
        xhr.send();

    }

    getForecast(query) {
        const url = this.forecastLink.replace("{query}", query);

        fetch(url)
            .then(response => response.json())
            .then(data => {
                if (data.cod !== "200") {
                    this.forecast = { error: true };
                    console.log("Forecast ERROR:", data);
                } else {
                    this.forecast = data.list;
                    console.log("Forecast response:", this.forecast);
                }
                this.tryDrawWeather();
            });
    }

    getWeather(query) {

        this.currentWeather = null;
        this.forecast = null;

        this.getCurrentWeather(query);
        this.getForecast(query);
    }

    tryDrawWeather() {
        if (this.currentWeather !== null && this.forecast !== null) {
            this.drawWeather();
        }
    }

    drawWeather() {
        this.resultsBlock.innerHTML = "";

        if (this.currentWeather.error) {
            this.resultsBlock.innerHTML = "<div style='padding:20px;'>\n" +
                "Location not found.</div>";
            return;
        }


        if (this.currentWeather) {
            const date = new Date(this.currentWeather.dt * 1000);

            const block = this.createWeatherBlock(
                `${date.toLocaleDateString("pl-PL")} ${date.toLocaleTimeString("pl-PL")}`,
                this.currentWeather.main.temp,
                this.currentWeather.main.feels_like,
                this.currentWeather.weather[0].icon,
                this.currentWeather.weather[0].description
            );

            this.resultsBlock.appendChild(block);
        }

        if (this.forecast && !this.forecast.error) {
            this.forecast.forEach(item => {
                const date = new Date(item.dt * 1000);

                const block = this.createWeatherBlock(
                    `${date.toLocaleDateString("pl-PL")} ${date.toLocaleTimeString("pl-PL")}`,
                    item.main.temp,
                    item.main.feels_like,
                    item.weather[0].icon,
                    item.weather[0].description
                );

                this.resultsBlock.appendChild(block);
            });
        }
    }

    createWeatherBlock(date, temp, feelsLike, icon, desc) {
        const weatherBlock = document.createElement("div");
        weatherBlock.className = "weather";

        const dateBlock = document.createElement("div");
        dateBlock.className = "date";
        dateBlock.innerHTML = date;
        weatherBlock.appendChild(dateBlock);

        const temperatureBlock = document.createElement("div");
        temperatureBlock.className = "temperature";
        temperatureBlock.innerHTML = `${Math.round(temp)} &deg;C`;
        weatherBlock.appendChild(temperatureBlock);

        const feelsLikeBlock = document.createElement("div");
        feelsLikeBlock.className = "feels_like";
        feelsLikeBlock.innerHTML = `Feels like: ${Math.round(feelsLike)} &deg;C`;
        weatherBlock.appendChild(feelsLikeBlock);

        const iconBlock = document.createElement("img");
        iconBlock.className = "icon";
        iconBlock.src = `http://openweathermap.org/img/wn/${icon}@2x.png`;
        weatherBlock.appendChild(iconBlock);

        const descriptionBlock = document.createElement("div");
        descriptionBlock.className = "description";
        descriptionBlock.innerHTML = desc;
        weatherBlock.appendChild(descriptionBlock);

        return weatherBlock;
    }
};

document.WeatherApp = new WeatherApp(
    "72287169f202308ffa2e36a09663c773",
    "#result-container"
);

document.querySelector("#checkButton").addEventListener("click", () => {
    const query = document.querySelector("#locationInput").value.trim();
    if (query.length > 0) {
        document.WeatherApp.getWeather(query);
    }
});
