// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title SportyToken
 * @dev Un token ERC20 simple para el club deportivo.
 * - Ownable: Solo el propietario puede acuñar nuevos tokens.
 * - ERC20Burnable: Los usuarios pueden quemar (destruir) sus tokens para canjearlos.
 * - No es pausable para mayor simplicidad.
 */
contract SportyToken is ERC20, ERC20Burnable, Ownable {

    /**
     * @dev Constructor del contrato.
     * @param initialOwner La dirección que será la propietaria del contrato.
     */
    constructor(address initialOwner)
        ERC20("sportytoken", "spt")
        Ownable(initialOwner)
    {
        // El nombre ("sportytoken") y el símbolo ("spt") están fijos.
        // El propietario se establece en el momento del despliegue.
    }

    /**
     * @dev Función para acuñar (crear) nuevos tokens y asignarlos a una dirección.
     * Restringido solo al propietario del contrato.
     * @param to La dirección que recibirá los nuevos tokens.
     * @param amount La cantidad de tokens a acuñar (recuerda los decimales, ej: 100 * 10**18 para 100 tokens).
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
