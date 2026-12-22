
from flask import Flask, request, jsonify
from predict import predict_expedition_success

app = Flask(__name__)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "running",
        "service": "PeakRisk ML Prediction API"
    })


@app.route("/predict", methods=["POST"])
def predict():

    data = request.get_json(silent=True)

    if not data:
        return jsonify({
            "error": "Request body must contain JSON data"
        }), 400

    required_fields = [
        "year",
        "season",
        "heightm",
        "region",
        "open_status",
        "trekking",
        "total_members",
        "camps"
    ]

    missing_fields = [
        field for field in required_fields
        if field not in data
    ]

    if missing_fields:
        return jsonify({
            "error": "Missing required fields",
            "fields": missing_fields
        }), 400

    try:
        result = predict_expedition_success(
            year=data["year"],
            season=data["season"],
            heightm=data["heightm"],
            region=data["region"],
            open_status=data["open_status"],
            trekking=data["trekking"],
            total_members=data["total_members"],
            camps=data["camps"]
        )

        return jsonify(result), 200

    except (TypeError, ValueError) as ex:
        return jsonify({
            "error": "Invalid input values",
            "message": str(ex)
        }), 400


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
