// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract NftCollection is ERC721, Ownable {
    using Strings for uint256;

    uint256 public maxSupply;
    uint256 public totalSupply;
    bool public mintPaused = false;

    string private baseURI;

    constructor(
        string memory _name,
        string memory _symbol,
        uint256 _maxSupply,
        string memory baseURI_
    ) ERC721(_name, _symbol) Ownable(msg.sender) {
        require(_maxSupply > 0, "Max supply must be > 0");
        maxSupply = _maxSupply;
        baseURI = baseURI_;
    }

    // --- Admin Controls ---
    function pauseMinting() external onlyOwner {
        mintPaused = true;
    }

    function unpauseMinting() external onlyOwner {
        mintPaused = false;
    }

    // --- Metadata ---
    function _baseURI() internal view override returns (string memory) {
        return baseURI;
    }

        function safeMint(address to, uint256 tokenId) external onlyOwner {
        require(!mintPaused, "Minting is paused");
        require(to != address(0), "Cannot mint to zero address");
        require(totalSupply < maxSupply, "Max supply reached");
        require(_ownerOf(tokenId) == address(0), "Token already minted");

        totalSupply += 1;
        _safeMint(to, tokenId);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");

        return string(
            abi.encodePacked(
                baseURI,
                tokenId.toString(),
                ".json"
            )
        );
    }
}
