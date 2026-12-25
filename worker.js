require("dotenv").config();

require("./src/config/db");

require("./src/workers/commentWorker");

require("./src/workers/analysisWorker");

console.log("Instagram workers started");
