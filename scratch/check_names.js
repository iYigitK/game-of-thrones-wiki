
async function test() {
    const response = await fetch(`https://anapioficeandfire.com/api/characters?page=1&pageSize=50`);
    const data = await response.json();
    console.log(data.map(c => c.name || "[No Name]").join(", "));
}
test();
