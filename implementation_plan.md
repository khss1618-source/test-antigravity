# Income Protection Insurance Advisor App

A modern, responsive web application designed to interview users about their personal and financial situation, and automatically recommend an optimal income protection insurance plan based on their inputs.

## Proposed Changes

### Web Application Core

#### [NEW] [index.html](file:///c:/Users/khss1/OneDrive/Desktop/test_antigravity/index.html)
The main structure of the web app containing the questionnaire form and the results display area.

#### [NEW] [styles.css](file:///c:/Users/khss1/OneDrive/Desktop/test_antigravity/styles.css)
A premium, modern design using vanilla CSS. It will feature:
- Clean typography (Google Fonts: Inter)
- A soothing, professional color palette (blues and soft whites)
- Glassmorphism effects for form containers
- Smooth transitions and micro-animations for form interactions

#### [NEW] [app.js](file:///c:/Users/khss1/OneDrive/Desktop/test_antigravity/app.js)
The logic to handle user inputs and calculate insurance needs.
- **Questions**: Age, Family structure, Income, Living expenses, Health/Smoking status, Savings.
- **Logic**: 
  - Required Monthly Amount = (Living Expenses - Estimated Public Pension/Bereaved Family Pension)
  - Duration = Until the youngest child becomes independent or until retirement age (e.g., 65).
  - Discount Eligibility = Check health and smoking status to recommend discounted plans.

## Verification Plan
- Open `index.html` in the browser.
- Fill out the form with sample data (e.g., 35-year-old married with 1 child).
- Verify the calculated recommendation makes logical sense.
