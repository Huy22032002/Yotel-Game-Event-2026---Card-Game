const fs = require("fs");
const path = require("path");

class FileUtil {
  static loadJSON(filePath) {
    try {
      const data = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error loading JSON from ${filePath}:`, error);
      return [];
    }
  }
}

class Logger {
  static info(message) {
    console.log(`[INFO] ${new Date().toISOString()}: ${message}`);
  }

  static error(message) {
    console.error(`[ERROR] ${new Date().toISOString()}: ${message}`);
  }

  static success(message) {
    console.log(`[SUCCESS] ${new Date().toISOString()}: ${message}`);
  }
}

module.exports = {
  FileUtil,
  Logger,
};
