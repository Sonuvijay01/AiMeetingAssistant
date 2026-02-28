let recognition;
let transcriptText = "";

if ("webkitSpeechRecognition" in window) {
  recognition = new webkitSpeechRecognition();
  recognition.continuous = true;

  recognition.onresult = function(event) {
    transcriptText = "";
    for (let i = 0; i < event.results.length; i++) {
      transcriptText += event.results[i][0].transcript;
    }
    document.getElementById("transcript").value = transcriptText;
  };
}
function startRecording() {
  recognition.start();
}

function stopRecording() {
  recognition.stop();
}
async function generateSummary() {
  const transcript = document.getElementById("transcript").value;

  const response = await fetch("/summarize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ transcript })
  });

  const data = await response.json();
  document.getElementById("summary").value = data.summary;
}

async function downloadPDF() {
  const summary = document.getElementById("summary").value;

  const response = await fetch("/download", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ summary })
  });

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "MeetingSummary.pdf";
  a.click();
}