const tableBody = document.getElementById("crypto-table");
const searchInput = document.getElementById("search");
let allCoins = [];

async function fetchCryptoData() {
    try {
        const res = await fetch(
            "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=true"
        );
        const data = await res.json();
        allCoins = data;
        displayCoins(allCoins);
    } catch (error) {
        console.error("Error fetching crypto data:", error);
        tableBody.innerHTML = "<tr><td colspan='4'>⚠ Unable to load data</td></tr>";
    }
}

function displayCoins(coins) {
    tableBody.innerHTML = "";
    coins.forEach((coin, index) => {
        const priceChange = coin.price_change_percentage_24h;
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <img src="${coin.image}" alt="${coin.name}" width="25">
                ${coin.name} (${coin.symbol.toUpperCase()})
            </td>
            <td>$${coin.current_price.toLocaleString()}</td>
            <td class="${priceChange >= 0 ? 'green' : 'red'}">
                ${priceChange.toFixed(2)}%
            </td>
            <td>
                <canvas id="chart-${index}"></canvas>
            </td>
        `;

        tableBody.appendChild(row);

        // Draw sparkline chart
        const ctx = document.getElementById(`chart-${index}`).getContext("2d");
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: coin.sparkline_in_7d.price.map((_, i) => i),
                datasets: [{
                    data: coin.sparkline_in_7d.price,
                    borderColor: priceChange >= 0 ? '#00ff99' : '#ff4d4d',
                    borderWidth: 1,
                    pointRadius: 0,
                    tension: 0.3
                }]
            },
            options: {
                responsive: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { display: false },
                    y: { display: false }
                }
            }
        });
    });
}

// Search filter
searchInput.addEventListener("input", () => {
    const searchValue = searchInput.value.toLowerCase();
    const filteredCoins = allCoins.filter(coin =>
        coin.name.toLowerCase().includes(searchValue) ||
        coin.symbol.toLowerCase().includes(searchValue)
    );
    displayCoins(filteredCoins);
});

// Fetch data on load
fetchCryptoData();
setInterval(fetchCryptoData, 60000);
