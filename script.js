async function obtenerPokemon(id) {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const data = await response.json();
    console.log(data);
    document.getElementById('imagenPoke').src = data.sprites.front_default;
    document.getElementById('nombres').textContent = data.name;
    document.getElementById('numPoke').textContent = data.id;
    document.getElementById('estadistica').textContent = data.stats[0].data_stats;
    document.getElementById('peso').textContent = data.weight;
    document.getElementById('altura').textContent = data.height;
}

obtenerPokemon(120);
