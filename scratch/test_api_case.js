
async function test() {
    const name = "jon snow";
    const response = await fetch(`https://anapioficeandfire.com/api/characters?name=${encodeURIComponent(name)}`);
    const data = await response.json();
    console.log("lowercase search results length:", data.length);
}
test();
