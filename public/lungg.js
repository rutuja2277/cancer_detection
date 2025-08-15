document.getElementById("detection-form").addEventListener("submit", async function (event) {
    event.preventDefault();

    // Get form elements
    const form = event.target;
    const imageInput = document.getElementById("imageUpload");
    const nameInput = document.getElementById("name");
    const ageInput = document.getElementById("Age");
    const checkboxes = form.querySelectorAll('input[type="checkbox"]');
    const submitBtn = form.querySelector('button[type="submit"]');
    const resultDiv = document.getElementById("result");

    // Show loading state
    submitBtn.disabled = true;
    resultDiv.textContent = "Analyzing your data...";
    resultDiv.className = "loading";

    try {
        // Prepare patient data
        const patientData = {
            name: nameInput.value,
            age: ageInput.value,
            smoking: document.getElementById("smoking").checked,
            yellowFingers: document.getElementById("yellowFingers").checked,
            allergy: document.getElementById("allergy").checked,
            alcoholConsuming: document.getElementById("alcoholConsuming").checked,
            coughing: document.getElementById("coughing").checked,
            chestPain: document.getElementById("chestPain").checked,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        };

        // 1. Run detection logic
        const isCancerDetected = simulateDetection(imageInput.files[0], patientData);
        
        // 2. Show results to user
        const resultMessage = isCancerDetected
            ? "Cancer Detected! If you're concerned about a health problem, it's important to seek professional advice as soon as possible. Our team of experienced doctors is available to discuss your symptoms and help guide you through the next steps."
            : "No Cancer Detected! Prioritize your well-being, rest, and healthy habits to stay strong throughout your journey.";
        
        resultDiv.textContent = resultMessage;
        resultDiv.className = isCancerDetected ? "result detected" : "result not-detected";

        // 3. Save data to Firebase
        await firebase.firestore().collection('patients').add({
            ...patientData,
            cancerDetected: isCancerDetected,
            recommendation: resultMessage
        });

        // 4. Handle image upload if exists
        if (imageInput.files[0]) {
            const formData = new FormData();
            formData.append('lung_image', imageInput.files[0]);
            formData.append('name', patientData.name);
            formData.append('age', patientData.age);
            
            await fetch('insert.php', {
                method: 'POST',
                body: formData
            });
        }

        // 5. CLEAR THE FORM AFTER SUCCESSFUL SUBMISSION
        form.reset();
        
    } catch (error) {
        console.error("Error:", error);
        resultDiv.textContent = "An error occurred. Please try again.";
        resultDiv.className = "error";
    } finally {
        submitBtn.disabled = false;
    }
});

// Your original detection function remains unchanged
function simulateDetection(imageFile, patientData) {
    const conditionsMet = Object.values(patientData).filter(
        (value) => value === true
    ).length;

    if (conditionsMet >= 2) {
        return true;
    }
    return Math.random() < 0.2;
}