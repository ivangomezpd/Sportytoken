# Guía de Despliegue - SportyToken

Esta guía te llevará paso a paso por el proceso de despliegue del contrato SportyToken en diferentes entornos.

## 📋 Prerequisitos

Antes de comenzar, asegúrate de tener:

- [ ] Node.js v16 o superior instalado
- [ ] Una wallet con ETH para gas fees
- [ ] Acceso a un proveedor RPC (Infura, Alchemy, etc.)
- [ ] Conocimientos básicos de Solidity y Ethereum

## 🎯 Opción 1: Despliegue con Remix IDE (Más Simple)

### Paso 1: Preparar Remix

1. Abre [Remix IDE](https://remix.ethereum.org/)
2. Crea un nuevo archivo: `SportyToken.sol`
3. Copia el código del contrato

### Paso 2: Compilar

1. Ve a la pestaña "Solidity Compiler" (icono de S)
2. Selecciona versión: `0.8.24` o superior
3. Haz clic en "Compile SportyToken.sol"
4. Verifica que no haya errores

### Paso 3: Conectar Wallet

1. Ve a la pestaña "Deploy & Run Transactions"
2. En "Environment", selecciona "Injected Provider - MetaMask"
3. Conecta tu wallet MetaMask
4. Selecciona la red (Sepolia para pruebas, Mainnet para producción)

### Paso 4: Desplegar

1. En "Contract", selecciona `SportyToken`
2. En "Deploy", ingresa la dirección del propietario inicial
   ```
   Ejemplo: 0x1234567890123456789012345678901234567890
   ```
3. Haz clic en "Deploy"
4. Confirma la transacción en MetaMask
5. Espera la confirmación (puede tardar 15-30 segundos)

### Paso 5: Verificar

1. Copia la dirección del contrato desplegado
2. Ve a [Etherscan](https://etherscan.io/) (o Sepolia Etherscan para testnet)
3. Busca tu contrato
4. Verifica que el despliegue fue exitoso

### Paso 6: Verificar el Código (Opcional pero Recomendado)

1. En Remix, ve a la pestaña "Plugin Manager"
2. Activa el plugin "Contract Verification - Etherscan"
3. Ingresa tu API key de Etherscan
4. Verifica el contrato

## 🛠 Opción 2: Despliegue con Hardhat (Recomendado para Producción)

### Paso 1: Configurar Proyecto

```bash
# Crear directorio del proyecto
mkdir sportytoken-deployment
cd sportytoken-deployment

# Inicializar proyecto Node.js
npm init -y

# Instalar Hardhat
npm install --save-dev hardhat

# Inicializar Hardhat
npx hardhat init
# Selecciona: "Create a JavaScript project"
```

### Paso 2: Instalar Dependencias

```bash
# Instalar OpenZeppelin
npm install @openzeppelin/contracts

# Instalar dotenv para variables de entorno
npm install --save-dev dotenv

# Instalar plugin de Etherscan
npm install --save-dev @nomiclabs/hardhat-etherscan
```

### Paso 3: Configurar Hardhat

Edita `hardhat.config.js`:

```javascript
require("@nomiclabs/hardhat-etherscan");
require("dotenv").config();

module.exports = {
  solidity: "0.8.24",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
    },
    mainnet: {
      url: process.env.MAINNET_RPC_URL,
      accounts: [process.env.PRIVATE_KEY],
    },
  },
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};
```

### Paso 4: Crear Archivo .env

Crea un archivo `.env` en la raíz del proyecto:

```env
# RPC URLs
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/TU_PROJECT_ID
MAINNET_RPC_URL=https://mainnet.infura.io/v3/TU_PROJECT_ID

# Private Key (¡NUNCA COMPARTAS ESTO!)
PRIVATE_KEY=tu_clave_privada_aqui

# Etherscan API Key
ETHERSCAN_API_KEY=tu_api_key_de_etherscan

# Dirección del propietario
OWNER_ADDRESS=0x1234567890123456789012345678901234567890
```

> [!CAUTION]
> **NUNCA** subas el archivo `.env` a Git. Añádelo a `.gitignore`

### Paso 5: Crear Script de Despliegue

Crea `scripts/deploy.js`:

```javascript
const hre = require("hardhat");

async function main() {
  // Obtener la dirección del propietario desde .env
  const ownerAddress = process.env.OWNER_ADDRESS;

  console.log("Deploying SportyToken...");
  console.log("Owner address:", ownerAddress);

  // Obtener el contrato
  const SportyToken = await hre.ethers.getContractFactory("SportyToken");

  // Desplegar
  const token = await SportyToken.deploy(ownerAddress);
  await token.waitForDeployment();

  const address = await token.getAddress();
  console.log("SportyToken deployed to:", address);

  // Esperar confirmaciones antes de verificar
  console.log("Waiting for block confirmations...");
  await token.deploymentTransaction().wait(6);

  // Verificar en Etherscan
  console.log("Verifying contract on Etherscan...");
  await hre.run("verify:verify", {
    address: address,
    constructorArguments: [ownerAddress],
  });

  console.log("Contract verified!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
```

### Paso 6: Copiar el Contrato

Copia `SportyToken.sol` a `contracts/SportyToken.sol`

### Paso 7: Compilar

```bash
npx hardhat compile
```

### Paso 8: Desplegar en Testnet (Sepolia)

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

Salida esperada:
```
Deploying SportyToken...
Owner address: 0x1234567890123456789012345678901234567890
SportyToken deployed to: 0xABCDEF...
Waiting for block confirmations...
Verifying contract on Etherscan...
Contract verified!
```

### Paso 9: Desplegar en Mainnet

> [!WARNING]
> Asegúrate de tener suficiente ETH para gas fees (~0.03-0.05 ETH)

```bash
npx hardhat run scripts/deploy.js --network mainnet
```

## ⚙️ Opción 3: Despliegue con Foundry

### Paso 1: Instalar Foundry

```bash
# En Linux/macOS
curl -L https://foundry.paradigm.xyz | bash
foundryup

# En Windows (usar WSL)
wsl
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

### Paso 2: Inicializar Proyecto

```bash
forge init sportytoken
cd sportytoken
```

### Paso 3: Instalar OpenZeppelin

```bash
forge install OpenZeppelin/openzeppelin-contracts
```

### Paso 4: Configurar Remappings

Crea `remappings.txt`:

```
@openzeppelin/=lib/openzeppelin-contracts/
```

### Paso 5: Copiar Contrato

Copia `SportyToken.sol` a `src/SportyToken.sol`

### Paso 6: Compilar

```bash
forge build
```

### Paso 7: Desplegar en Testnet

```bash
forge create SportyToken \
  --rpc-url https://sepolia.infura.io/v3/TU_PROJECT_ID \
  --private-key TU_CLAVE_PRIVADA \
  --constructor-args 0xTU_DIRECCION_PROPIETARIO \
  --verify \
  --etherscan-api-key TU_API_KEY_ETHERSCAN
```

### Paso 8: Desplegar en Mainnet

```bash
forge create SportyToken \
  --rpc-url https://mainnet.infura.io/v3/TU_PROJECT_ID \
  --private-key TU_CLAVE_PRIVADA \
  --constructor-args 0xTU_DIRECCION_PROPIETARIO \
  --verify \
  --etherscan-api-key TU_API_KEY_ETHERSCAN
```

## 🔍 Verificación Post-Despliegue

### 1. Verificar Propietario

```bash
# Con Hardhat
npx hardhat console --network sepolia

> const token = await ethers.getContractAt("SportyToken", "0xDIRECCION_CONTRATO")
> await token.owner()
'0x1234567890123456789012345678901234567890'
```

### 2. Verificar Nombre y Símbolo

```bash
> await token.name()
'sportytoken'
> await token.symbol()
'spt'
```

### 3. Probar Acuñación

```bash
> const amount = ethers.parseEther("100")
> await token.mint("0xDIRECCION_DESTINO", amount)
> await token.balanceOf("0xDIRECCION_DESTINO")
100000000000000000000n
```

## 📊 Costos Estimados

| Red | Gas Estimado | Precio Gas | Costo Total |
|-----|--------------|------------|-------------|
| Sepolia (Testnet) | ~1,200,000 | 20 Gwei | ~0.024 ETH (GRATIS) |
| Ethereum Mainnet | ~1,200,000 | 30 Gwei | ~0.036 ETH (~$90) |
| Polygon Mainnet | ~1,200,000 | 50 Gwei | ~0.06 MATIC (~$0.05) |
| Arbitrum | ~1,200,000 | 0.1 Gwei | ~0.00012 ETH (~$0.30) |

> **Nota**: Los precios son aproximados y varían según las condiciones de la red

## 🎁 Obtener ETH de Testnet

### Sepolia Faucets

1. [Alchemy Sepolia Faucet](https://sepoliafaucet.com/)
2. [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)
3. [QuickNode Sepolia Faucet](https://faucet.quicknode.com/ethereum/sepolia)

### Proceso

1. Ve a uno de los faucets
2. Conecta tu wallet o pega tu dirección
3. Solicita ETH de testnet (normalmente 0.5 ETH)
4. Espera 1-2 minutos

## 🔐 Mejores Prácticas de Seguridad

### Antes del Despliegue

- [ ] Audita el código
- [ ] Prueba en testnet primero
- [ ] Verifica la dirección del propietario
- [ ] Usa una hardware wallet para mainnet
- [ ] Considera usar un multisig como propietario

### Durante el Despliegue

- [ ] Verifica el gas price antes de desplegar
- [ ] Confirma la red correcta
- [ ] Guarda la dirección del contrato
- [ ] Guarda el hash de la transacción

### Después del Despliegue

- [ ] Verifica el contrato en Etherscan
- [ ] Prueba las funciones básicas
- [ ] Documenta la dirección del contrato
- [ ] Configura alertas de Etherscan
- [ ] Transfiere la propiedad a un multisig

## 🚨 Solución de Problemas

### Error: "Insufficient funds"

**Causa**: No tienes suficiente ETH para gas fees

**Solución**: 
```bash
# Verifica tu saldo
cast balance 0xTU_DIRECCION --rpc-url $RPC_URL

# Obtén más ETH de un faucet (testnet) o compra ETH (mainnet)
```

### Error: "Nonce too high"

**Causa**: Transacción pendiente o nonce desincronizado

**Solución**:
```bash
# Resetea el nonce en MetaMask
# Settings > Advanced > Reset Account
```

### Error: "Contract verification failed"

**Causa**: Parámetros del constructor incorrectos

**Solución**:
```bash
# Verifica manualmente con los parámetros correctos
npx hardhat verify --network sepolia DIRECCION_CONTRATO "0xDIRECCION_PROPIETARIO"
```

## 📝 Checklist Final

Antes de considerar el despliegue completo:

- [ ] Contrato compilado sin errores
- [ ] Desplegado en testnet y probado
- [ ] Contrato verificado en Etherscan
- [ ] Funciones básicas probadas (mint, transfer, burn)
- [ ] Propiedad transferida a dirección segura (multisig)
- [ ] Documentación actualizada con dirección del contrato
- [ ] Equipo notificado de la dirección del contrato
- [ ] Configuradas alertas de monitoreo

---

**¡Felicidades!** Has desplegado exitosamente SportyToken 🎉
