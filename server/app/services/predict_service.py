import numpy as np
from PIL import Image
import tensorflow as tf


model = tf.keras.models.load_model(r"D:\Projects\Rice_disease_prediction\server\ml_model\rice_disease_prediction.keras")

class_names = ['Bacterial Leaf Blight',
 'Brown Spot',
 'Healthy Rice Leaf',
 'Leaf Blast',
 'Leaf scald',
 'Sheath Blight']

async def predict_service(file):
    # Implement your prediction logic here
    # For example, you can save the file and run a model on it
    image = Image.open(file.file)
    # Add a batch dimension
    image_array = np.array(image)
    image_array = np.expand_dims(image_array, axis=0)
    predictions = model.predict(image_array)
    prediction = np.argmax(predictions, axis=1)


    return {"message": "Prediction successful", "filename": file.filename, "predictions": predictions.tolist(), "predicted_class": class_names[int(prediction[0])]}