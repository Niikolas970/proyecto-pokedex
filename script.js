let pokemonActual = 1;
let dataActual = null;
let esShiny = false; 
async function obtenerPokemon(id) {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    const data = await response.json();
    console.log(data);
    const responseSp = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
    const dataSp = await responseSp.json();
    const descripcionEs = dataSp.flavor_text_entries.find(function (entry) {
    return entry.language.name === 'es';
    })
    document.getElementById('descripcion').textContent = descripcionEs.flavor_text;
    console.log(dataSp);
    dataActual = data;
    document.getElementById('imagenPoke').src = data.sprites.front_default;
    let nombre = data.name;
    let nombreMayus = nombre.charAt(0).toUpperCase() + nombre.slice(1);
    document.getElementById('nombres').textContent = 'Nombre: ' + nombreMayus;
    document.getElementById('numPoke').textContent = data.id;
    document.getElementById('estadistica').textContent = 'Estadistica ' + data.stats[0].base_stat;
    document.getElementById('peso').textContent = 'Peso ' + data.weight + ' kg';
    document.getElementById('altura').textContent = 'Altura ' + data.height;
    document.getElementById('tituloPokemon').textContent = nombreMayus
}
document.getElementById('botonShiny').addEventListener("change", function () {
    if (esShiny) {
        document.getElementById('imagenPoke').src = dataActual.sprites.front_default;
        esShiny = false;
    } else {
        document.getElementById('imagenPoke').src = dataActual.sprites.front_shiny;
        esShiny = true;
    }
});
document.getElementById('derecha').addEventListener("click", function () {
    if (pokemonActual >= 492) {
        pokemonActual = 1;
    } else {
        pokemonActual++;
    }
    obtenerPokemon(pokemonActual);
});
document.getElementById('izquierda').addEventListener("click", function () {
    if (pokemonActual <= 1) {
        pokemonActual = 492;
    } else {
        pokemonActual--;
    }
    obtenerPokemon(pokemonActual);
});
document.getElementById('centro').addEventListener("click", function () {
    pokemonActual = 1;
    obtenerPokemon(pokemonActual);
});
obtenerPokemon(pokemonActual);