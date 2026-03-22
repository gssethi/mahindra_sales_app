<?php
/**
 * Database Connection (PDO)
 * Connection pool equivalent using PDO
 */

if (!class_exists('Database')) {
    require_once __DIR__ . '/config.php';
    
    class Database {
    private static $instance = null;
    private $connection = null;

    private function __construct() {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ];
            
            $this->connection = new PDO($dsn, DB_USER, DB_PASS, $options);
        } catch (PDOException $e) {
            error_log("Database connection error: " . $e->getMessage());
            // Throw exception - let the route handler catch it
            throw new Exception("Database connection failed: " . $e->getMessage());
        }
    }

    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    public function getConnection() {
        return $this->connection;
    }

    /**
     * Execute a prepared query
     * @param string $query SQL query with placeholders
     * @param array $params Parameters for placeholders
     * @return PDOStatement
     */
    public function query($query, $params = []) {
        try {
            $stmt = $this->connection->prepare($query);
            $stmt->execute($params);
            return $stmt;
        } catch (PDOException $e) {
            $errorMsg = $e->getMessage();
            error_log("Query error: " . $errorMsg . " | Query: " . $query . " | Params: " . json_encode($params));
            // Include actual error message for debugging
            throw new Exception("Database query failed: " . $errorMsg);
        }
    }

    /**
     * Begin transaction
     */
    public function beginTransaction() {
        return $this->connection->beginTransaction();
    }

    /**
     * Commit transaction
     */
    public function commit() {
        return $this->connection->commit();
    }

    /**
     * Rollback transaction
     */
    public function rollback() {
        return $this->connection->rollBack();
    }

    /**
     * Get last insert ID
     */
    public function lastInsertId() {
        return $this->connection->lastInsertId();
    }
}

    // Helper function for easy access
    if (!function_exists('db')) {
        function db() {
            return Database::getInstance()->getConnection();
        }
    }
} // End class_exists check

