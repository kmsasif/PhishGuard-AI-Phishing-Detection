const mongoose = require('mongoose');

const modelMetricSchema = new mongoose.Schema({
  model_name: {
    type: String,
    required: true,
  },
  model_version: {
    type: String,
    required: true,
  },
  dataset_name: {
    type: String,
    required: true,
  },
  dataset_size: {
    type: Number,
    required: true,
  },
  train_size: {
    type: Number,
    required: true,
  },
  test_size: {
    type: Number,
    required: true,
  },
  accuracy: {
    type: Number,
    required: true,
  },
  precision: {
    type: Number,
    required: true,
  },
  recall: {
    type: Number,
    required: true,
  },
  f1_score: {
    type: Number,
    required: true,
  },
  roc_auc: {
    type: Number,
    required: true,
  },
  confusion_matrix: {
    type: Array,
    required: true,
  },
  feature_importance: {
    type: Map,
    of: Number,
    default: {},
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('ModelMetric', modelMetricSchema);
