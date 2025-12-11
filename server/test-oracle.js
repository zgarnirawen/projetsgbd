const oracledb = require('oracledb');

async function testOracleConnection() {
    try {
        console.log('Test de connexion Oracle...');
        console.log('Version oracledb:', oracledb.versionString);
        
        const connection = await oracledb.getConnection({
            user: "SYSTEM",
            password: "rawen123",
            connectString: "localhost:1521/XEPDB1"
        });
        
        console.log('✅ Connexion réussie!');
        
        const result = await connection.execute('SELECT SYSDATE FROM DUAL');
        console.log('Date système Oracle:', result.rows[0][0]);
        
        await connection.close();
    } catch (err) {
        console.error('❌ Erreur:', err.message);
    }
}

testOracleConnection();