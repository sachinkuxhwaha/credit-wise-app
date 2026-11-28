from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

bundle = joblib.load("loan_model.pkl")
model = bundle["model"]
scaler = bundle["scaler"]
ohe = bundle["ohe"]
feature_columns = bundle["feature_columns"]

class LoanApplication(BaseModel):
    Applicant_Income: float
    Coapplicant_Income: float
    Age: float
    Dependents: float
    Existing_Loans: float
    Savings: float
    Collateral_Value: float
    Loan_Amount: float
    Loan_Term: float
    Credit_Score: float
    DTI_Ratio: float
    Education_Level: str
    Employment_Status: str
    Marital_Status: str
    Loan_Purpose: str
    Property_Area: str
    Gender: str
    Employer_Category: str

@app.get("/")
def home():
    return {"status": "CreditWise API is running"}

@app.post("/predict")
def predict_loan(data: LoanApplication):
    df = pd.DataFrame([data.model_dump()])

    # 1. Encode Education_Level alphabetically (same as LabelEncoder)
    edu_map = {"Graduate": 0, "Not Graduate": 1}
    df["Education_Level"] = df["Education_Level"].map(edu_map).fillna(0)

    # 2. One-Hot Encode nominal columns
    ohe_cols = [
        "Employment_Status",
        "Marital_Status",
        "Loan_Purpose",
        "Property_Area",
        "Gender",
        "Employer_Category",
    ]
    encoded = ohe.transform(df[ohe_cols])
    encoded_df = pd.DataFrame(encoded, columns=ohe.get_feature_names_out(ohe_cols), index=df.index)
    df = pd.concat([df.drop(columns=ohe_cols), encoded_df], axis=1)

    # 3. Feature Engineering (matches exact feature_columns)
    df["DTI_Ratio_sq"] = df["DTI_Ratio"] ** 2
    df["Credit_Score_sq"] = df["Credit_Score"] ** 2
    df["Applicant_Income_log"] = np.log1p(df["Applicant_Income"])

    # Only drop DTI_Ratio and Credit_Score (Applicant_Income stays in feature_columns)
    df = df.drop(columns=["DTI_Ratio", "Credit_Score"])

    # 4. Align exact column order and scale
    df = df.reindex(columns=feature_columns, fill_value=0)
    scaled_features = scaler.transform(df)

    # 5. Predict
    prediction = int(model.predict(scaled_features)[0])
    probability = float(model.predict_proba(scaled_features)[0][1])

    return {
        "approved": bool(prediction == 1),
        "probability": round(probability * 100, 1),
    }