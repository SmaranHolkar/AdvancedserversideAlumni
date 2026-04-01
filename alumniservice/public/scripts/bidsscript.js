// Client-side logic for submitting and managing featured alumni bids.
document.getElementById('btncancelbid').addEventListener('click', async () => {
    if (!confirm("Are you sure you want to cancel your bid for today?")) return;
    
    const response = await fetch('/bid/cancel', { method: 'DELETE' });
    const result = await response.json();
    const resultDiv = document.getElementById('bidResult');
    if (result.success) {
        resultDiv.innerHTML = `<p style="color: green; font-weight: bold;">✅ ${result.message}</p>`;
    } else {
        resultDiv.innerHTML = `<p style="color: red; font-weight: bold;">❌ Error: ${result.message}</p>`;
    }
});

document.getElementById('btnbid')
.addEventListener('click', async ()=>{
    const bidamount = document.getElementById('bidAmount').value
    if(parseFloat(bidamount) < 1){
        return 
    }
    const biddata = {
        bidamount: bidamount
    }
    const response = await fetch('/bid/makebid', {
        method : 'POST',
        headers : {
            'Content-Type' : 'application/json'
        },
        body : JSON.stringify(biddata)
    })

    const result = await response.json()
    const resultDiv = document.getElementById('bidResult');
    if (result.success) {
        resultDiv.innerHTML = `<p style="color: green; font-weight: bold;">✅ ${result.message}</p>`;
    } else {
        resultDiv.innerHTML = `<p style="color: red; font-weight: bold;">❌ Error: ${result.message}</p>`;
    }
})

async function loadAlumniOfTheDay() {
    const res = await fetch('/alumni/alumni-of-the-day');
    const data = await res.json();
    document.getElementById('alumniName').textContent = data.name;
    document.getElementById('alumniClass').textContent = data.class;
    document.getElementById('alumniJob').textContent = data.job;
    document.getElementById('alumniQuote').textContent = data.quote;
    document.getElementById('highestBid').textContent = `£${data.highestBid}`;
    document.getElementById('timeRemaining').textContent = data.timeRemaining;
}

async function loadBidStatus() {
    const res = await fetch('/bid/status');
    if (res.ok) {
        const data = await res.json();
        if (data.success && data.data) {
            document.getElementById('featuresUsed').textContent = data.data.featuresUsed;
        }
    }
}

window.onload = () => {
    loadAlumniOfTheDay();
    loadBidStatus();
};