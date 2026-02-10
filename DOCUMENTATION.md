# Documentación Técnica - SportyToken

## 📐 Arquitectura del Contrato

### Diagrama de Herencia

```
ERC20 (OpenZeppelin)
  ↑
  |
ERC20Burnable (OpenZeppelin)
  ↑
  |
Ownable (OpenZeppelin)
  ↑
  |
SportyToken
```

### Componentes Principales

#### 1. ERC20 Base
Proporciona la funcionalidad estándar del token:
- Transferencias
- Aprobaciones
- Consultas de saldo
- Suministro total

#### 2. ERC20Burnable
Añade la capacidad de quemar tokens:
- `burn(uint256 amount)`: Quema tokens del propio saldo
- `burnFrom(address account, uint256 amount)`: Quema tokens de otra cuenta (requiere aprobación)

#### 3. Ownable
Gestiona el control de acceso:
- `owner()`: Consulta el propietario actual
- `transferOwnership(address newOwner)`: Transfiere la propiedad
- `renounceOwnership()`: Renuncia a la propiedad (¡CUIDADO!)

## 🔧 Especificación Técnica

### Parámetros del Token

| Parámetro | Valor | Descripción |
|-----------|-------|-------------|
| Nombre | "sportytoken" | Nombre completo del token |
| Símbolo | "spt" | Símbolo corto (ticker) |
| Decimales | 18 | Precisión decimal (estándar ERC20) |
| Suministro Inicial | 0 | No se acuñan tokens en el constructor |
| Suministro Máximo | Ilimitado | No hay límite de acuñación |

### Constructor

```solidity
constructor(address initialOwner)
    ERC20("sportytoken", "spt")
    Ownable(initialOwner)
```

**Parámetros:**
- `initialOwner`: Dirección que será el propietario del contrato

**Comportamiento:**
1. Inicializa el token ERC20 con nombre y símbolo
2. Establece el propietario inicial
3. No acuña tokens inicialmente (suministro = 0)

### Función: mint

```solidity
function mint(address to, uint256 amount) public onlyOwner
```

**Descripción:** Acuña nuevos tokens y los asigna a una dirección específica.

**Parámetros:**
- `to`: Dirección que recibirá los tokens
- `amount`: Cantidad de tokens a acuñar (en wei, 1 token = 10^18 wei)

**Restricciones:**
- Solo puede ser llamada por el propietario (`onlyOwner`)

**Eventos Emitidos:**
- `Transfer(address(0), to, amount)`: Indica la creación de tokens

**Ejemplo:**
```javascript
// Acuñar 1000 tokens
await token.mint("0x123...", ethers.parseEther("1000"));
```

### Función: burn (heredada)

```solidity
function burn(uint256 amount) public virtual
```

**Descripción:** Quema (destruye) tokens del saldo del llamador.

**Parámetros:**
- `amount`: Cantidad de tokens a quemar

**Restricciones:**
- El llamador debe tener suficiente saldo

**Eventos Emitidos:**
- `Transfer(msg.sender, address(0), amount)`: Indica la destrucción de tokens

## 🔐 Modelo de Seguridad

### Control de Acceso

```mermaid
graph TD
    A[Propietario] -->|mint| B[Acuñar Tokens]
    A -->|transferOwnership| C[Transferir Propiedad]
    D[Cualquier Usuario] -->|transfer| E[Transferir Tokens]
    D -->|burn| F[Quemar Tokens]
    D -->|approve| G[Aprobar Gastos]
```

### Vectores de Ataque y Mitigaciones

| Riesgo | Descripción | Mitigación |
|--------|-------------|------------|
| Acuñación Ilimitada | El propietario puede acuñar infinitos tokens | Usar multisig como propietario |
| Pérdida de Propiedad | Transferir a dirección incorrecta | Verificar dirección antes de `transferOwnership` |
| Compromiso de Clave | Robo de clave privada del propietario | Usar hardware wallet + multisig |
| Renunciar Propiedad | Llamar `renounceOwnership()` por error | Evitar usar esta función |

### Recomendaciones de Seguridad

> [!CAUTION]
> **NUNCA** llames a `renounceOwnership()` a menos que quieras perder permanentemente la capacidad de acuñar tokens.

#### Para Propietarios

1. **Usa una Billetera Multifirma**: Gnosis Safe, Multisig Wallet
2. **Hardware Wallet**: Ledger, Trezor para almacenar claves
3. **Verifica Direcciones**: Siempre verifica las direcciones antes de acuñar
4. **Límites de Acuñación**: Considera implementar límites diarios/mensuales

#### Para Usuarios

1. **Verifica el Contrato**: Asegúrate de interactuar con el contrato correcto
2. **Aprobaciones Limitadas**: Solo aprueba la cantidad necesaria
3. **Revoca Aprobaciones**: Revoca aprobaciones antiguas que no uses

## 💾 Almacenamiento de Datos

### Variables de Estado (Heredadas)

```solidity
// De ERC20
mapping(address => uint256) private _balances;
mapping(address => mapping(address => uint256)) private _allowances;
uint256 private _totalSupply;
string private _name;
string private _symbol;

// De Ownable
address private _owner;
```

### Costos de Gas Estimados

| Operación | Gas Estimado | Costo (20 Gwei) |
|-----------|--------------|-----------------|
| Despliegue | ~1,200,000 | ~0.024 ETH |
| mint | ~50,000 | ~0.001 ETH |
| transfer | ~45,000 | ~0.0009 ETH |
| burn | ~30,000 | ~0.0006 ETH |
| approve | ~45,000 | ~0.0009 ETH |

> **Nota**: Los costos varían según el precio del gas y la red

## 🧪 Testing

### Tests Recomendados

#### 1. Tests de Despliegue
```javascript
describe("Deployment", function () {
  it("Should set the right owner", async function () {
    const [owner] = await ethers.getSigners();
    const token = await SportyToken.deploy(owner.address);
    expect(await token.owner()).to.equal(owner.address);
  });

  it("Should have correct name and symbol", async function () {
    const token = await SportyToken.deploy(owner.address);
    expect(await token.name()).to.equal("sportytoken");
    expect(await token.symbol()).to.equal("spt");
  });
});
```

#### 2. Tests de Acuñación
```javascript
describe("Minting", function () {
  it("Should mint tokens to address", async function () {
    const amount = ethers.parseEther("100");
    await token.mint(addr1.address, amount);
    expect(await token.balanceOf(addr1.address)).to.equal(amount);
  });

  it("Should fail if non-owner tries to mint", async function () {
    await expect(
      token.connect(addr1).mint(addr2.address, 100)
    ).to.be.revertedWith("Ownable: caller is not the owner");
  });
});
```

#### 3. Tests de Quema
```javascript
describe("Burning", function () {
  it("Should burn tokens from balance", async function () {
    const mintAmount = ethers.parseEther("100");
    const burnAmount = ethers.parseEther("30");
    
    await token.mint(addr1.address, mintAmount);
    await token.connect(addr1).burn(burnAmount);
    
    expect(await token.balanceOf(addr1.address)).to.equal(
      mintAmount - burnAmount
    );
  });
});
```

## 📊 Casos de Uso Detallados

### Caso 1: Sistema de Recompensas por Asistencia

**Flujo:**
1. Miembro asiste a entrenamiento
2. Sistema verifica asistencia (off-chain)
3. Propietario acuña 10 SPT para el miembro
4. Miembro acumula tokens en su wallet

**Implementación:**
```javascript
// Backend del club
async function rewardAttendance(memberAddress) {
  const rewardAmount = ethers.parseEther("10"); // 10 SPT
  const tx = await token.mint(memberAddress, rewardAmount);
  await tx.wait();
  console.log(`Rewarded ${memberAddress} with 10 SPT`);
}
```

### Caso 2: Canje de Productos

**Flujo:**
1. Usuario selecciona producto (ej: camiseta = 50 SPT)
2. Usuario quema 50 SPT
3. Sistema off-chain detecta el burn
4. Club envía el producto al usuario

**Implementación:**
```javascript
// Frontend de la aplicación
async function redeemProduct(productId, cost) {
  const burnAmount = ethers.parseEther(cost.toString());
  const tx = await token.burn(burnAmount);
  await tx.wait();
  
  // Notificar al backend
  await fetch('/api/redeem', {
    method: 'POST',
    body: JSON.stringify({ productId, txHash: tx.hash })
  });
}
```

### Caso 3: Transferencia entre Miembros

**Flujo:**
1. Usuario A quiere regalar tokens a Usuario B
2. Usuario A transfiere 20 SPT a Usuario B
3. Usuario B recibe los tokens

**Implementación:**
```javascript
async function giftTokens(recipientAddress, amount) {
  const transferAmount = ethers.parseEther(amount.toString());
  const tx = await token.transfer(recipientAddress, transferAmount);
  await tx.wait();
  console.log(`Transferred ${amount} SPT to ${recipientAddress}`);
}
```

## 🔄 Integración con Aplicaciones

### Web3.js

```javascript
const Web3 = require('web3');
const web3 = new Web3('https://mainnet.infura.io/v3/YOUR-PROJECT-ID');

const contractAddress = '0x...';
const abi = [...]; // ABI del contrato

const token = new web3.eth.Contract(abi, contractAddress);

// Consultar saldo
const balance = await token.methods.balanceOf(userAddress).call();

// Transferir tokens
await token.methods.transfer(recipientAddress, amount).send({
  from: userAddress
});
```

### Ethers.js

```javascript
const { ethers } = require('ethers');

const provider = new ethers.JsonRpcProvider('https://mainnet.infura.io/v3/YOUR-PROJECT-ID');
const signer = new ethers.Wallet(privateKey, provider);

const token = new ethers.Contract(contractAddress, abi, signer);

// Consultar saldo
const balance = await token.balanceOf(userAddress);

// Acuñar tokens (solo propietario)
await token.mint(recipientAddress, ethers.parseEther("100"));
```

### React + Wagmi

```typescript
import { useContractWrite, useContractRead } from 'wagmi';

function MintTokens() {
  const { write } = useContractWrite({
    address: contractAddress,
    abi: SportyTokenABI,
    functionName: 'mint',
  });

  const handleMint = () => {
    write({
      args: [recipientAddress, ethers.parseEther("100")],
    });
  };

  return <button onClick={handleMint}>Mint 100 SPT</button>;
}
```

## 📈 Mejoras Futuras

### 1. Límites de Acuñación

```solidity
uint256 public constant MAX_SUPPLY = 1_000_000 * 10**18; // 1 millón de tokens

function mint(address to, uint256 amount) public onlyOwner {
    require(totalSupply() + amount <= MAX_SUPPLY, "Exceeds max supply");
    _mint(to, amount);
}
```

### 2. Sistema de Roles

```solidity
import "@openzeppelin/contracts/access/AccessControl.sol";

contract SportyToken is ERC20, ERC20Burnable, AccessControl {
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");
    
    constructor(address admin) ERC20("sportytoken", "spt") {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(MINTER_ROLE, admin);
    }
    
    function mint(address to, uint256 amount) public onlyRole(MINTER_ROLE) {
        _mint(to, amount);
    }
}
```

### 3. Pausable

```solidity
import "@openzeppelin/contracts/security/Pausable.sol";

contract SportyToken is ERC20, ERC20Burnable, Ownable, Pausable {
    function pause() public onlyOwner {
        _pause();
    }
    
    function unpause() public onlyOwner {
        _unpause();
    }
    
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 amount
    ) internal override whenNotPaused {
        super._beforeTokenTransfer(from, to, amount);
    }
}
```

## 📚 Referencias

- [ERC20 Standard](https://eips.ethereum.org/EIPS/eip-20)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Solidity Documentation](https://docs.soliditylang.org/)
- [Ethereum Development Documentation](https://ethereum.org/en/developers/docs/)

---

**Última actualización**: Febrero 2026
