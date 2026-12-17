const DEF = "+proj=cass +lat_0=4 +lon_0=102 +x_0=457199.2653722 +y_0=274319.5592233 +a=6377299.366 +rf=300.801725543355 +towgs84=-11,851,5,0,0,0,0 +to_meter=0.914398530744441 +no_defs";
const $ = id => document.getElementById(id);
let csv = "";
$("def").textContent = DEF;

function parse(line) {
    const parts = /[\t;]/.test(line) ? line.split(/[\t;]/).map(s => s.replace(/,/g, "")) : line.split(/[,\s]+/);
    const v = parts.map(s => s.trim()).filter(Boolean).map(Number);
    return v.length === 2 && v.every(Number.isFinite) ? v : null;
}

function run() {
    const rows = ["easting,northing,latitude,longitude"];
    $("out").textContent = "";
    $("in").value.split("\n").forEach((line, i) => {
        if (!line.trim()) return;
        const tr = $("out").insertRow(),
            p = parse(line);
        if (!p) {
            const td = tr.insertCell();
            td.colSpan = 4;
            td.className = "warn";
            td.textContent = "Line " + (i + 1) + ": enter two numbers, without thousands separators";
            return
        }
        const [lon, lat] = proj4(DEF, "WGS84", p);
        const odd = !(lat > 1 && lat < 7.5 && lon > 99 && lon < 105);
        [p[0], p[1], lat.toFixed(7), lon.toFixed(7)].forEach(x => tr.insertCell().textContent = x);
        if (odd) {
            tr.className = "warn";
            tr.title = "Outside Peninsular Malaysia. Check the values and their order."
        }
        rows.push([p[0], p[1], lat.toFixed(7), lon.toFixed(7)].join(","));
    });
    if ($("out").querySelector("tr[title]")) $("msg").textContent = "Highlighted points fall outside Peninsular Malaysia.";
    else $("msg").textContent = "";
    csv = rows.join("\n");
}
$("in").addEventListener("input", run);
$("copy").addEventListener("click", () => navigator.clipboard.writeText(csv).then(() => $("msg").textContent = "Copied").catch(() => $("msg").textContent = "Copy was blocked. Select the table and copy it."));
if (window.proj4) run();
else $("msg").textContent = "The projection library did not load. Reload the page.";