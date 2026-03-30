document.addEventListener('DOMContentLoaded', () => {
    let coursesData = [];
    let gradesMapping = {};

    const courseContainer = document.getElementById('courseContainer');
    const programType = courseContainer.dataset.program || 'bict';
    
    const fileMap = {
        'bict': 'courses.json',
        'bet': 'bet-courses.json',
        'mtt': 'mtt-courses.json'
    };
    const coursesFile = fileMap[programType] || 'courses.json';
    const storageKey = `gpa_progress_${programType}`;

    const finalGPADisplay = document.getElementById('finalGPA');
    const totalCreditsDisplay = document.getElementById('totalCredits');
    const courseCountDisplay = document.getElementById('courseCount');
    const resetBtn = document.getElementById('resetBtn');
    const themeToggle = document.getElementById('themeToggle');
    const calculateBtn = document.getElementById('calculateBtn');
    const saveBtn = document.getElementById('saveBtn');

    // Sample data for fallback (when fetch is blocked by CORS in local file:// access)
    const FALLBACK_COURSES = [
      {
        "semester": "Year 1 Semester 1",
        "courses": [
          {"name":"Electronic Circuits","credits":2,"type":"C"},
          {"name":"Program Designing and Programming","credits":3,"type":"C"},
          {"name":"Productivity and Collaborative Tools","credits":1,"type":"C"},
          {"name":"Fundamentals of Physics for Technology","credits":3,"type":"C"},
          {"name":"Fundamentals of Mathematics for Technology","credits":3,"type":"C"},
          {"name":"Communication Skills I","credits":2,"type":"NGP"},
          {"name":"Personality Development","credits":2,"type":"C"}
        ]
      },
      {
        "semester": "Year 1 Semester 2",
        "courses": [
          {"name":"Human Computer Interaction","credits":2,"type":"C"},
          {"name":"Skill Development Project I","credits":1,"type":"C"},
          {"name":"Web Technologies","credits":2,"type":"C"},
          {"name":"Introduction to Multimedia","credits":2,"type":"C"},
          {"name":"Mathematics for Technology I","credits":3,"type":"C"},
          {"name":"Communication Skills II","credits":2,"type":"NGP"},
          {"name":"Principles of Management","credits":2,"type":"C"},
          {"name":"Health and Wellbeing","credits":2,"type":"C"},
          {"name":"Fundamentals of Electricity and Magnetism","credits":3,"type":"O"}
        ]
      },
      {
        "semester": "Year 2 Semester 1",
        "courses": [
          {"name":"Operating Systems","credits":2,"type":"C"},
          {"name":"Data Structures and Algorithms","credits":3,"type":"C"},
          {"name":"Object Oriented Programming","credits":3,"type":"C"},
          {"name":"Software System Design","credits":2,"type":"C"},
          {"name":"Skill Development Project II","credits":2,"type":"C"},
          {"name":"Engineering Economics","credits":2,"type":"C"},
          {"name":"Communication Skills III","credits":2,"type":"NGP"},
          {"name":"Mathematics for Technology II","credits":3,"type":"O"}
        ]
      },
      {
        "semester": "Year 2 Semester 2",
        "courses": [
          {"name":"Computational Mathematics","credits":3,"type":"C"},
          {"name":"Database Systems","credits":3,"type":"C"},
          {"name":"Communication and Learning Skills","credits":1,"type":"C"},
          {"name":"Fundamentals of Statistics","credits":2,"type":"C"},
          {"name":"Data Communication and Networking","credits":2,"type":"C"},
          {"name":"Introduction to Information Systems","credits":2,"type":"C"},
          {"name":"Foreign Language","credits":2,"type":"C"},
          {"name":"Ethics in Science and Technology","credits":2,"type":"C"}
        ]
      },
      {
        "semester": "Year 3 Semester 1",
        "courses": [
          {"name":"Software Project Management","credits":2,"type":"C"},
          {"name":"Scientific Computer Applications","credits":2,"type":"C"},
          {"name":"Skill Development Project III","credits":2,"type":"C"},
          {"name":"Computational Statistics","credits":3,"type":"O"},
          {"name":"Design and Analysis of Algorithms","credits":2,"type":"C"},
          {"name":"Software Verification and Validation","credits":3,"type":"C"},
          {"name":"Internet of Things","credits":3,"type":"O"},
          {"name":"Advance Computer Networks","credits":2,"type":"O"},
          {"name":"Basics of Virtual Reality","credits":2,"type":"O"},
          {"name":"Legal and Patent Aspects","credits":1,"type":"C"}
        ]
      },
      {
        "semester": "Year 3 Semester 2",
        "courses": [
          {"name":"E-Business Systems","credits":2,"type":"C"},
          {"name":"Computer Organization and Architecture","credits":2,"type":"C"},
          {"name":"Information Security","credits":3,"type":"C"},
          {"name":"Robotics","credits":3,"type":"O"},
          {"name":"Advanced Software System Design","credits":2,"type":"O"},
          {"name":"Embedded Systems","credits":3,"type":"C"},
          {"name":"Research Methodology","credits":2,"type":"C"},
          {"name":"Mobile Application Development","credits":2,"type":"O"},
          {"name":"Basics of Game Development","credits":2,"type":"O"},
          {"name":"Basics of Accountancy","credits":2,"type":"C"}
        ]
      },
      {
        "semester": "Year 4 Semester 1",
        "courses": [
          {"name":"Mobile Computing","credits":3,"type":"C"},
          {"name":"Internet Applications","credits":2,"type":"C"},
          {"name":"Software Engineering","credits":2,"type":"C"},
          {"name":"Current Topics in Information Technology","credits":2,"type":"C"},
          {"name":"Data Science","credits":3,"type":"O"},
          {"name":"Artificial Intelligence","credits":2,"type":"O"},
          {"name":"Digital Image Processing","credits":2,"type":"O"},
          {"name":"Computer Graphics and Visualization","credits":2,"type":"O"},
          {"name":"Entrepreneurship","credits":2,"type":"C"},
          {"name":"Human Resource Management","credits":2,"type":"O"}
        ]
      },
      {
        "semester": "Year 4 Semester 2",
        "courses": [
          {"name":"Research Project","credits":8,"type":"C"},
          {"name":"Industrial Training","credits":6,"type":"C"}
        ]
      }
    ];

    const FALLBACK_GRADES = {
        "A+": 4.0, "A": 4.0, "A-": 3.7, "B+": 3.3, "B": 3.0, "B-": 2.7, 
        "C+": 2.3, "C": 2.0, "C-": 1.7, "D+": 1.3, "D": 1.0, "E": 0.0
    };

    // Initialize App
    async function init() {
        try {
            const [coursesRes, gradesRes] = await Promise.all([
                fetch(coursesFile),
                fetch('grades.json')
            ]);
            
            coursesData = await coursesRes.json();
            gradesMapping = await gradesRes.json();
            
            console.log('Data loaded dynamically from JSON files.');
        } catch (error) {
            console.warn('Fetch restricted (CORS) or files missing. Using integrated fallback data.', error);
            coursesData = FALLBACK_COURSES;
            gradesMapping = FALLBACK_GRADES;
            
            if (!document.getElementById('fileHint')) {
                const hint = document.createElement('div');
                hint.id = 'fileHint';
                hint.style.cssText = 'background: #fef9c3; color: #854d0e; padding: 0.75rem; text-align: center; font-size: 0.875rem; border-bottom: 2px solid #fde047; font-weight: 500;';
                hint.innerHTML = '⚠️ Note: Browser security (CORS) is blocking dynamic JSON loading. <b>Integrated fallback data is active.</b>';
                document.body.prepend(hint);
            }
        } finally {
            console.log('GPA Calculator Initialized.');
            renderCourses();
            setupEventListeners();
            loadProgress(); // Restore saved GPA values
            calculateGPA();
        }
    }

    // Render Courses grouped by Semester
    function renderCourses() {
        courseContainer.innerHTML = '';
        
        coursesData.forEach((semesterData, semIdx) => {
            const semGroup = document.createElement('section');
            semGroup.className = 'semester-group';
            
            let coursesHTML = `
                <h2 class="semester-title">${semesterData.semester}</h2>
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th class="checkbox-col">Select</th>
                                <th class="name-col">Course Name</th>
                                <th class="credit-col">Credits</th>
                                <th class="type-col">Type</th>
                                <th class="grade-col">Grade</th>
                            </tr>
                        </thead>
                        <tbody>
            `;

            semesterData.courses.forEach((course, courseIdx) => {
                // Support both structures (BICT: name/type/credits, BET: code/name/credits/type/status)
                const courseName = course.code ? `${course.code} - ${course.name}` : course.name;
                const courseStatus = course.status || course.type;
                const badgeText = course.code ? course.type : course.type; // Show category for BET, type for BICT
                
                const isCompulsory = courseStatus === 'C';
                const isNGP = courseStatus === 'NGP';
                const courseId = `course-${semIdx}-${courseIdx}`;
                
                coursesHTML += `
                    <tr class="course-row" data-credits="${course.credits}" data-status="${courseStatus}">
                        <td class="checkbox-col" data-label="Select">
                            <input type="checkbox" 
                                id="${courseId}-check" 
                                class="course-checkbox" 
                                ${isCompulsory ? 'checked disabled' : ''} 
                                ${isNGP ? 'disabled' : 'checked'}>
                        </td>
                        <td class="name-col" data-label="Course Name">
                            ${courseName}
                        </td>
                        <td class="credit-col" data-label="Credits">
                            ${course.credits}
                        </td>
                        <td class="type-col" data-label="Type">
                            <span class="badge badge-${badgeText.toLowerCase()}">${badgeText}</span>
                        </td>
                        <td class="grade-col" data-label="Grade">
                            <select class="grade-select" id="${courseId}-grade" ${isNGP ? 'disabled' : ''}>
                                <option value="">Select</option>
                                ${Object.keys(gradesMapping).map(g => `<option value="${g}">${g}</option>`).join('')}
                            </select>
                        </td>
                    </tr>
                `;
            });

            coursesHTML += `
                        </tbody>
                    </table>
                </div>
            `;
            
            semGroup.innerHTML = coursesHTML;
            courseContainer.appendChild(semGroup);
        });
    }

    // Save Progress to localStorage
    function saveProgress() {
        const rows = document.querySelectorAll('.course-row');
        const progress = {};
        
        rows.forEach((row, idx) => {
            const checkbox = row.querySelector('.course-checkbox');
            const gradeSelect = row.querySelector('.grade-select');
            progress[idx] = {
                selected: checkbox.checked,
                grade: gradeSelect.value
            };
        });
        
        localStorage.setItem(storageKey, JSON.stringify(progress));
        
        // Visual feedback
        const originalText = saveBtn.textContent;
        saveBtn.textContent = '✅ Saved!';
        saveBtn.classList.remove('btn-primary');
        saveBtn.style.backgroundColor = '#10b981';
        
        setTimeout(() => {
            saveBtn.textContent = originalText;
            saveBtn.style.backgroundColor = '';
            saveBtn.classList.add('btn-primary');
        }, 2000);
    }

    // Load Progress from localStorage
    function loadProgress() {
        const saved = localStorage.getItem(storageKey);
        if (!saved) return;
        
        try {
            const progress = JSON.parse(saved);
            const rows = document.querySelectorAll('.course-row');
            
            rows.forEach((row, idx) => {
                const data = progress[idx];
                if (data) {
                    const checkbox = row.querySelector('.course-checkbox');
                    const gradeSelect = row.querySelector('.grade-select');
                    
                    if (!checkbox.disabled) checkbox.checked = data.selected;
                    if (!gradeSelect.disabled) gradeSelect.value = data.grade;
                }
            });
            console.log('Saved progress restored.');
        } catch (e) {
            console.error('Error loading progress:', e);
        }
    }

    // Setup Event Listeners
    function setupEventListeners() {
        // Real-time calculation on any change
        courseContainer.addEventListener('change', (e) => {
            if (e.target.classList.contains('course-checkbox') || e.target.classList.contains('grade-select')) {
                calculateGPA();
            }
        });

        // Calculate Button (Fallback/Manual refresh)
        calculateBtn.addEventListener('click', calculateGPA);

        // Save Button
        saveBtn.addEventListener('click', saveProgress);

        // Reset Button
        resetBtn.addEventListener('click', () => {
            const selects = document.querySelectorAll('.grade-select');
            selects.forEach(s => s.value = '');
            
            const checkboxes = document.querySelectorAll('.course-checkbox:not([disabled])');
            checkboxes.forEach(c => c.checked = true);
            
            localStorage.removeItem(storageKey); // Clear local storage too
            calculateGPA();
        });

        // Theme Toggle
        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
        });

        // Load saved theme
        if (localStorage.getItem('theme') === 'dark') {
            document.body.classList.add('dark-mode');
        }
    }

    // GPA Calculation Logic
    function calculateGPA() {
        let totalQualityPoints = 0;
        let totalGPAUnits = 0;
        let coursesUsed = 0;

        const rows = document.querySelectorAll('.course-row');
        
        rows.forEach(row => {
            const checkbox = row.querySelector('.course-checkbox');
            const gradeSelect = row.querySelector('.grade-select');
            const credits = parseFloat(row.dataset.credits);
            const status = row.dataset.status;

            // Only count if checkbox is checked and it's NOT an NGP course
            if (checkbox.checked && status !== 'NGP') {
                const grade = gradeSelect.value;
                if (grade && gradesMapping[grade] !== undefined) {
                    const points = gradesMapping[grade];
                    totalQualityPoints += (credits * points);
                    totalGPAUnits += credits;
                    coursesUsed++;
                    
                    row.style.opacity = '1';
                } else {
                    // Normal opacity for unselected rows
                    row.style.opacity = '1';
                }
            } else if (!checkbox.checked) {
                row.style.opacity = '0.5';
            }
        });

        const gpa = totalGPAUnits > 0 ? (totalQualityPoints / totalGPAUnits) : 0;
        
        // Truncate to 2 decimal places as per FOT standard
        const truncatedGPA = Math.floor(gpa * 100) / 100;
        
        // Update UI with animation
        animateValue(finalGPADisplay, truncatedGPA.toFixed(2));
        totalCreditsDisplay.textContent = totalGPAUnits;
        courseCountDisplay.textContent = coursesUsed;
    }

    // Simple counter animation for GPA
    function animateValue(obj, value) {
        obj.textContent = value;
        obj.style.transform = 'scale(1.1)';
        setTimeout(() => {
            obj.style.transform = 'scale(1)';
        }, 200);
    }

    // Start the app
    init();
});
