import os
import pandas as pd
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

os.makedirs('models', exist_ok=True)

def train_category_classifier():
    df = pd.read_csv('datasets/resume_categories_dataset.csv')
    X_train, X_test, y_train, y_test = train_test_split(df['resume_text'], df['category'], test_size=0.2, random_state=42)
    model = make_pipeline(TfidfVectorizer(stop_words='english'), LogisticRegression(max_iter=1000))
    model.fit(X_train, y_train)
    print("Category Classifier Accuracy:", model.score(X_test, y_test))
    joblib.dump(model, 'models/category_classifier.pkl')

def train_ats_score_model():
    df = pd.read_csv('datasets/resume_ats_score_dataset.csv')
    X = df.drop('ats_score', axis=1)
    y = df['ats_score']
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train_scaled, y_train)
    print("ATS Score R2:", model.score(X_test_scaled, y_test))
    
    joblib.dump(model, 'models/ats_score_model.pkl')
    joblib.dump(scaler, 'models/ats_score_scaler.pkl')

def train_placement_readiness_model():
    df = pd.read_csv('datasets/placement_readiness_dataset.csv')
    # dummy encode role
    df = pd.get_dummies(df, columns=['role'], drop_first=True)
    X = df.drop('readiness_percentage', axis=1)
    y = df['readiness_percentage']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train_scaled, y_train)
    print("Placement Readiness R2:", model.score(X_test_scaled, y_test))
    
    joblib.dump(model, 'models/placement_readiness.pkl')
    joblib.dump(scaler, 'models/placement_scaler.pkl')
    # Save the columns to know dummy variables at inference time
    joblib.dump(list(X.columns), 'models/placement_columns.pkl')

def train_experience_level_model():
    df = pd.read_csv('datasets/experience_level_dataset.csv')
    X_train, X_test, y_train, y_test = train_test_split(df['resume_text'], df['experience_level'], test_size=0.2, random_state=42)
    model = make_pipeline(TfidfVectorizer(stop_words='english'), LogisticRegression(max_iter=1000))
    model.fit(X_train, y_train)
    print("Experience Level Classifier Accuracy:", model.score(X_test, y_test))
    joblib.dump(model, 'models/experience_classifier.pkl')

if __name__ == '__main__':
    train_category_classifier()
    train_ats_score_model()
    train_placement_readiness_model()
    train_experience_level_model()
    print("All models trained and saved!")
