const API_URL = "https://68bb0de384055bce63f104a5.mockapi.io/api/v1/dispositivos_IoT";
let currentScene = 1;

document.addEventListener("DOMContentLoaded", () => {
    loadRecordsScene1();
    loadRecordsScene2();

    document.getElementById("deviceForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const status = document.getElementById("status").value;
        const ip = document.getElementById("ip").value.trim();
        const date = new Date().toLocaleString("es-MX", { timeZone: "America/Mexico_City" });

        if (!name || !status || !ip) {
            alert("Todos los campos son obligatorios");
            return;
        }

        const newRecord = { name, status, ip, date };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newRecord)
            });

            if (!response.ok) throw new Error("Error al agregar el registro");

            document.getElementById("deviceForm").reset();
            loadRecordsScene1();
            loadRecordsScene2();
        } catch (error) {
            console.error("Error en agregar registro:", error.message);
        }
    });

    // Polling cada 2 segundos
    setInterval(() => {
        loadRecordsScene1();
        loadRecordsScene2();
    }, 2000);

    // Botón para cambiar de escena
    document.getElementById("toggleScene").addEventListener("click", () => {
        if (currentScene === 1) {
            document.getElementById("scene1").classList.add("d-none");
            document.getElementById("scene2").classList.remove("d-none");
            currentScene = 2;
        } else {
            document.getElementById("scene2").classList.add("d-none");
            document.getElementById("scene1").classList.remove("d-none");
            currentScene = 1;
        }
    });
});

async function loadRecordsScene1() {
    try {
        const response = await fetch(`${API_URL}?sortBy=id&order=desc&limit=10`);
        if (!response.ok) throw new Error("Error al obtener registros escena 1");

        const data = await response.json();
        const tableBody = document.getElementById("recordsTableScene1");
        tableBody.innerHTML = "";

        data.forEach(record => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.name}</td>
                <td>${record.status}</td>
                <td>${record.ip}</td>
                <td>${record.date}</td>
            `;
            tableBody.appendChild(row);
        });

        if (data.length > 0) {
            document.getElementById("lastStatus").textContent = data[0].status;
        }
    } catch (error) {
        console.error("Error en cargar registros escena 1:", error.message);
    }
}

async function loadRecordsScene2() {
    try {
        const response = await fetch(`${API_URL}`);
        if (!response.ok) throw new Error("Error al obtener registros escena 2");

        console.log("Refrescar registros escena 2");
        
        const data = await response.json();

        // Orden descendente por ID
        data.sort((a, b) => Number(b.id) - Number(a.id));

        // Cortar a máximo 10 elementos
        const limitedData = data.slice(0, 10);

        const tableBody = document.getElementById("recordsTableScene2");
        tableBody.innerHTML = "";

        limitedData.forEach(record => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.name}</td>
                <td>${record.status}</td>
                <td>${record.ip}</td>
                <td>${record.date}</td>
            `;
            tableBody.appendChild(row);
        });
    } catch (error) {
        console.error("Error en cargar registros escena 2:", error.message);
    }
}

setInterval(() => {
    loadRecordsScene2();
}, 2000);