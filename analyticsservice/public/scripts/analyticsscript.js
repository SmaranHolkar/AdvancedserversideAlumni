// Frontend logic for Analytics Dashboard.
// Fetches alumni data and renders 8 charts:
// All charts are filterable by programme and graduation year.

let rawData = null;
// Chart instance references so we can destroy and re-render on filter
let chartInstances = {};

document.addEventListener('DOMContentLoaded', async () => {
    try {
        const response = await fetch('/analytics/data');
        const result = await response.json();

        document.getElementById('loading').style.display = 'none';

        if (result.success) {
            document.getElementById('dashboard-content').style.display = 'grid';
            rawData = result.data;
            renderAllCharts(rawData);

            // Filter controls
            document.getElementById('btnApplyFilter').addEventListener('click', applyFilter);
            document.getElementById('btnClearFilter').addEventListener('click', clearFilter);

            // Export CSV
            const exportFn = (e) => { e.preventDefault(); exportToCSV(rawData); };
            document.getElementById('btnExportCSV').addEventListener('click', exportFn);
            if (document.getElementById('btnExportCSVNav')) {
                document.getElementById('btnExportCSVNav').addEventListener('click', exportFn);
            }
        } else {
            document.getElementById('loading').innerText = 'Failed to load data.';
        }
    } catch (e) {
        console.error('Error loading analytics data: ', e);
        document.getElementById('loading').innerText = 'Error loading analytics data.';
    }
});

// Apply filters by programme keyword and/or graduation year
function applyFilter() {
    const programme = document.getElementById('filterProgramme').value.trim().toLowerCase();
    const gradYear = document.getElementById('filterGradYear').value.trim();

    if (!rawData) return;

    // Filter degrees by programme name and graduation year
    const filteredAlumniIDs = rawData.degrees
        .filter(deg => {
            const matchesProg = programme ? deg.degreeName.toLowerCase().includes(programme) : true;
            const matchesYear = gradYear ? String(deg.completionDate).includes(gradYear) : true;
            return matchesProg && matchesYear;
        })
        .map(deg => deg.alumniID);

    // If filters active, restrict all other records to those alumni IDs
    const filtered = {
        degrees: rawData.degrees.filter(d =>
            (programme ? d.degreeName.toLowerCase().includes(programme) : true) &&
            (gradYear ? String(d.completionDate).includes(gradYear) : true)
        ),
        certifications: filteredAlumniIDs.length > 0
            ? rawData.certifications.filter(c => filteredAlumniIDs.includes(c.alumniID))
            : rawData.certifications,
        courses: filteredAlumniIDs.length > 0
            ? rawData.courses.filter(c => filteredAlumniIDs.includes(c.alumniID))
            : rawData.courses,
        employment: filteredAlumniIDs.length > 0
            ? rawData.employment.filter(e => filteredAlumniIDs.includes(e.alumniID))
            : rawData.employment
    };

    renderAllCharts(filtered);
}

function clearFilter() {
    document.getElementById('filterProgramme').value = '';
    document.getElementById('filterGradYear').value = '';
    renderAllCharts(rawData);
}

// Destroy all existing chart instances before re-rendering
function destroyCharts() {
    Object.values(chartInstances).forEach(c => { if (c) c.destroy(); });
    chartInstances = {};
}

function renderAllCharts(data) {
    destroyCharts();
    chartInstances['skillsGapChart']      = initSkillsGapChart(data);
    chartInstances['industrySectorChart'] = initIndustrySectorChart(data);
    chartInstances['jobTitlesChart']      = initJobTitlesChart(data);
    chartInstances['topEmployersChart']   = initTopEmployersChart(data);
    chartInstances['geoChart']            = initGeoChart(data);
    chartInstances['certTrendChart']      = initCertTrendChart(data);
    chartInstances['skillsRadarChart']    = initSkillsRadarChart(data);
    chartInstances['devBreakdownChart']   = initDevBreakdownChart(data);
}

// Download a chart canvas as a PNG image
function downloadChart(canvasId) {
    const canvas = document.getElementById(canvasId);
    const link = document.createElement('a');
    link.download = `${canvasId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
}

// Chart 1: Curriculum Skills Gap
// Shows certifications/courses alumni had to self-acquire post-graduation,
// indicating gaps in the university curriculum.
function initSkillsGapChart(data) {
    const techCounts = {};
    const allSelfAcquired = data.certifications.concat(data.courses);
    allSelfAcquired.forEach(item => {
        const name = (item.certName || item.courseName || '').toLowerCase();
        if (name.includes('aws') || name.includes('azure') || name.includes('cloud')) techCounts['Cloud'] = (techCounts['Cloud'] || 0) + 1;
        else if (name.includes('data') || name.includes('sql') || name.includes('python')) techCounts['Data/Analytics'] = (techCounts['Data/Analytics'] || 0) + 1;
        else if (name.includes('security') || name.includes('cyber')) techCounts['Cybersecurity'] = (techCounts['Cybersecurity'] || 0) + 1;
        else if (name.includes('agile') || name.includes('scrum') || name.includes('project')) techCounts['Agile/PM'] = (techCounts['Agile/PM'] || 0) + 1;
        else if (name.includes('docker') || name.includes('kubernetes') || name.includes('devops')) techCounts['DevOps'] = (techCounts['DevOps'] || 0) + 1;
        else techCounts['Other'] = (techCounts['Other'] || 0) + 1;
    });

    const ctx = document.getElementById('skillsGapChart').getContext('2d');
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(techCounts),
            datasets: [{
                label: 'Self-Acquired Skills (Curriculum Gap)',
                data: Object.values(techCounts),
                backgroundColor: ['#e74c3c', '#3498db', '#f39c12', '#2ecc71', '#9b59b6', '#95a5a6']
            }]
        },
        options: {
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, title: { display: true, text: 'No. of Alumni' } } }
        }
    });
}

// Chart 2: Employment by Industry Sector
// Categorises alumni employment records by broad industry sector.
function initIndustrySectorChart(data) {
    const sectors = {};
    data.employment.forEach(job => {
        const role = (job.role || '').toLowerCase();
        const company = (job.companyName || '').toLowerCase();
        let sector = 'Other';
        if (role.includes('software') || role.includes('developer') || role.includes('engineer') || company.includes('tech')) sector = 'Technology';
        else if (role.includes('data') || role.includes('analyst')) sector = 'Data & Analytics';
        else if (role.includes('finance') || role.includes('bank') || role.includes('account')) sector = 'Finance';
        else if (role.includes('consult')) sector = 'Consulting';
        else if (role.includes('market') || role.includes('media')) sector = 'Marketing/Media';
        else if (role.includes('health') || role.includes('medical') || role.includes('nhs')) sector = 'Healthcare';
        sectors[sector] = (sectors[sector] || 0) + 1;
    });

    const ctx = document.getElementById('industrySectorChart').getContext('2d');
    return new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(sectors),
            datasets: [{
                data: Object.values(sectors),
                backgroundColor: ['#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c']
            }]
        },
        options: { plugins: { legend: { position: 'right' } } }
    });
}

// Chart 3: Most Common Job Titles
// Shows the top 8 most frequent job roles held by alumni.
function initJobTitlesChart(data) {
    const titles = {};
    data.employment.forEach(job => {
        if (!job.role) return;
        const title = job.role.trim();
        titles[title] = (titles[title] || 0) + 1;
    });

    const sorted = Object.entries(titles).sort((a, b) => b[1] - a[1]).slice(0, 8);

    const ctx = document.getElementById('jobTitlesChart').getContext('2d');
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sorted.map(x => x[0]),
            datasets: [{
                label: 'Number of Alumni',
                data: sorted.map(x => x[1]),
                backgroundColor: 'rgba(52, 152, 219, 0.7)',
                borderColor: 'rgb(52, 152, 219)',
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            plugins: { legend: { display: false } },
            scales: { x: { beginAtZero: true, title: { display: true, text: 'No. of Alumni' } } }
        }
    });
}

// Chart 4: Top n Employers
// Shows the top 8 companies employing the most alumni.
function initTopEmployersChart(data) {
    const employers = {};
    data.employment.forEach(job => {
        if (!job.companyName) return;
        const name = job.companyName.trim();
        employers[name] = (employers[name] || 0) + 1;
    });

    const sorted = Object.entries(employers).sort((a, b) => b[1] - a[1]).slice(0, 8);

    const ctx = document.getElementById('topEmployersChart').getContext('2d');
    return new Chart(ctx, {
        type: 'pie',
        data: {
            labels: sorted.map(x => x[0]),
            datasets: [{
                data: sorted.map(x => x[1]),
                backgroundColor: ['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#e91e63']
            }]
        },
        options: { plugins: { legend: { position: 'right' } } }
    });
}

// Chart 5: Geographic Distribution
// Uses the institutionUrl field from degrees as a proxy for location/institution.
function initGeoChart(data) {
    const institutions = {};
    data.degrees.forEach(deg => {
        const inst = (deg.institutionUrl || 'Unknown').trim();
        institutions[inst] = (institutions[inst] || 0) + 1;
    });

    const sorted = Object.entries(institutions).sort((a, b) => b[1] - a[1]).slice(0, 10);

    const ctx = document.getElementById('geoChart').getContext('2d');
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sorted.map(x => x[0]),
            datasets: [{
                label: 'Alumni Count',
                data: sorted.map(x => x[1]),
                backgroundColor: 'rgba(46, 204, 113, 0.7)',
                borderColor: 'rgb(46, 204, 113)',
                borderWidth: 1
            }]
        },
        options: {
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, title: { display: true, text: 'No. of Alumni' } } }
        }
    });
}

// Chart 6: Certification Acquisition Over Time (Line chart)
// Groups all self-acquired certifications and courses by completion year to reveal
// how alumni upskilling has accelerated or changed over time.
function initCertTrendChart(data) {
    const yearCounts = {};
    const allItems = data.certifications.concat(data.courses);

    allItems.forEach(item => {
        const raw = item.completionDate || '';
        // Extract a 4-digit year from any date format (YYYY-MM-DD, YYYY, etc.)
        const match = raw.match(/\b(20\d{2})\b/);
        const year = match ? match[1] : 'Unknown';
        yearCounts[year] = (yearCounts[year] || 0) + 1;
    });

    // Sort years chronologically, pushing 'Unknown' to the end
    const sorted = Object.entries(yearCounts).sort((a, b) => {
        if (a[0] === 'Unknown') return 1;
        if (b[0] === 'Unknown') return -1;
        return a[0].localeCompare(b[0]);
    });

    const ctx = document.getElementById('certTrendChart').getContext('2d');
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: sorted.map(x => x[0]),
            datasets: [{
                label: 'Certifications & Courses Completed',
                data: sorted.map(x => x[1]),
                borderColor: 'rgb(52, 152, 219)',
                backgroundColor: 'rgba(52, 152, 219, 0.15)',
                borderWidth: 2,
                pointBackgroundColor: 'rgb(52, 152, 219)',
                pointRadius: 5,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            plugins: { legend: { display: true } },
            scales: {
                x: { title: { display: true, text: 'Year' } },
                y: { beginAtZero: true, title: { display: true, text: 'No. Completed' } }
            }
        }
    });
}

// Chart 7: Post-Graduation Skills Radar
// Shows the relative distribution of self-acquired skill categories across 6 dimensions,
// revealing which areas graduates most commonly upskill in after leaving university.
function initSkillsRadarChart(data) {
    const categories = {
        'Cloud': 0,
        'Data/Analytics': 0,
        'Cybersecurity': 0,
        'Agile/PM': 0,
        'DevOps': 0,
        'Other': 0
    };

    const allItems = data.certifications.concat(data.courses);
    allItems.forEach(item => {
        const name = (item.certName || item.courseName || '').toLowerCase();
        if (name.includes('aws') || name.includes('azure') || name.includes('cloud')) categories['Cloud']++;
        else if (name.includes('data') || name.includes('sql') || name.includes('python')) categories['Data/Analytics']++;
        else if (name.includes('security') || name.includes('cyber')) categories['Cybersecurity']++;
        else if (name.includes('agile') || name.includes('scrum') || name.includes('project')) categories['Agile/PM']++;
        else if (name.includes('docker') || name.includes('kubernetes') || name.includes('devops')) categories['DevOps']++;
        else categories['Other']++;
    });

    const ctx = document.getElementById('skillsRadarChart').getContext('2d');
    return new Chart(ctx, {
        type: 'radar',
        data: {
            labels: Object.keys(categories),
            datasets: [{
                label: 'Alumni Skill Acquisition',
                data: Object.values(categories),
                backgroundColor: 'rgba(155, 89, 182, 0.2)',
                borderColor: 'rgb(155, 89, 182)',
                borderWidth: 2,
                pointBackgroundColor: 'rgb(155, 89, 182)',
                pointRadius: 4
            }]
        },
        options: {
            plugins: { legend: { display: true } },
            scales: {
                r: {
                    beginAtZero: true,
                    ticks: { stepSize: 1 },
                    pointLabels: { font: { size: 12 } }
                }
            }
        }
    });
}

// Chart 8: Professional Development Breakdown
// Compares the raw volume of each profile record type across the alumni cohort,
// revealing whether graduates prioritise formal degrees, certifications, or courses.
function initDevBreakdownChart(data) {
    const counts = [
        data.degrees.length,
        data.certifications.length,
        data.courses.length,
        data.employment.length
    ];
    const labels = ['Degrees', 'Certifications', 'Courses', 'Employment Records'];
    const colours = [
        'rgba(52, 152, 219, 0.7)',
        'rgba(231, 76, 60, 0.7)',
        'rgba(46, 204, 113, 0.7)',
        'rgba(243, 156, 18, 0.7)'
    ];

    const ctx = document.getElementById('devBreakdownChart').getContext('2d');
    return new Chart(ctx, {
        type: 'polarArea',
        data: {
            labels: labels,
            datasets: [{
                data: counts,
                backgroundColor: colours,
                borderColor: colours.map(c => c.replace('0.7', '1')),
                borderWidth: 1
            }]
        },
        options: {
            plugins: { legend: { position: 'right' } },
            scales: { r: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
    });
}

// Export the currently filtered data to CSV
function exportToCSV(data) {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Type,Name,Entity,Date\n';

    data.degrees.forEach(row => {
        csvContent += `Degree,${row.degreeName || ''},${row.institutionUrl || ''},${row.completionDate || ''}\n`;
    });
    data.courses.forEach(row => {
        csvContent += `Course,${row.courseName || ''},${row.courseUrl || ''},${row.completionDate || ''}\n`;
    });
    data.certifications.forEach(row => {
        csvContent += `Certification,${row.certName || ''},${row.certUrl || ''},${row.completionDate || ''}\n`;
    });
    data.employment.forEach(row => {
        csvContent += `Employment,${row.role || ''},${row.companyName || ''},${row.startDate || ''}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'alumni_analytics_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
