# CreditWise AI: Loan Approval Prediction

A supervised machine learning project that predicts whether a loan application is **approved (1)** or **rejected (0)**. This is a **binary classification** problem.

## Dataset

- 1,000 applications, 19 features and 1 target (`Loan_Approved`)
- About 70% rejected and 30% approved (imbalanced classes)
- 50 missing values per column

## Pipeline

1. **EDA**: class balance, histograms, box plots for outliers and a correlation heatmap. `Credit_Score` correlates most positively with approval and `DTI_Ratio` most negatively.
2. **Missing values**: mean for numerical columns, mode for categorical columns (`SimpleImputer`).
3. **Encoding**: `LabelEncoder` for binary and ordinal columns, `OneHotEncoder(drop="first")` for nominal columns.
4. **Feature engineering**: `Credit_Score²`, `DTI_Ratio²` and `log1p(Applicant_Income)`.
5. **Split and scale**: 80/20 train-test split, then `StandardScaler` fitted on the training data only.

## Models

| Model                    | Notes                                              |
| ------------------------ | -------------------------------------------------- |
| Logistic Regression      | Best balance of precision and recall               |
| kNN (k = 5)              | Struggles when many features make data sparse      |
| **Gaussian Naive Bayes** | **Highest precision, selected as the final model** |

## Evaluation

Approving a risky customer costs more than rejecting a good one, so metrics are ranked:

1. **Precision** `TP / (TP + FP)`: avoids approving high-risk customers
2. **Recall** `TP / (TP + FN)`: avoids missing good customers
3. **F1 score**: balance of precision and recall

Accuracy and the confusion matrix are also reported.

## Result

Feature engineering improved Logistic Regression overall and raised Naive Bayes precision the most. **Gaussian Naive Bayes** is used for the final predictions.

## Tech Stack

Python, pandas, NumPy, scikit-learn, matplotlib, seaborn
