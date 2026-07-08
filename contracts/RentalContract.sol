// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract RentalContract {
    enum RentalStatus { Pending, Approved, Rejected, Returned }

    struct Rental {
        uint256 id;
        uint256 materialId;
        address renter;
        uint256 deposit;
        uint256 rentalPrice;
        uint256 guarantee;
        uint256 startTime;
        uint256 endTime;
        RentalStatus status;
    }

    address public owner;
    uint256 public rentalCount;
    mapping(uint256 => Rental) public rentals;
    mapping(uint256 => uint256) public materialDeposits; // materialId => required deposit
    uint256 public rentalDurationSeconds = 30; // For demo: 30 seconds per rental

    event RentalRequested(uint256 indexed rentalId, uint256 materialId, address renter, uint256 deposit);
    event RentalApproved(uint256 indexed rentalId);
    event RentalRejected(uint256 indexed rentalId);
    event RentalReturned(uint256 indexed rentalId);
    event DepositReturned(uint256 indexed rentalId, address renter, uint256 amount);
    event RentalDurationUpdated(uint256 newDurationSeconds);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function setMaterialDeposit(uint256 materialId, uint256 deposit) external onlyOwner {
        materialDeposits[materialId] = deposit;
    }

    function setRentalDurationSeconds(uint256 seconds_) external onlyOwner {
        require(seconds_ > 0, "Duration must be greater than 0");
        rentalDurationSeconds = seconds_;
        emit RentalDurationUpdated(seconds_);
    }

    function requestRental(uint256 materialId) external payable {
        require(materialDeposits[materialId] > 0, "Material not available for rent");
        require(msg.value >= materialDeposits[materialId], "Insufficient deposit");

        uint256 deposit = msg.value;
        uint256 rentalPrice = deposit / 2; // 50% for rental
        uint256 guarantee = deposit - rentalPrice; // 50% for guarantee (handles odd numbers)

        rentalCount++;
        Rental memory newRental;
        newRental.id = rentalCount;
        newRental.materialId = materialId;
        newRental.renter = msg.sender;
        newRental.deposit = deposit;
        newRental.rentalPrice = rentalPrice;
        newRental.guarantee = guarantee;
        newRental.startTime = 0;
        newRental.endTime = 0;
        newRental.status = RentalStatus.Pending;

        rentals[rentalCount] = newRental;

        emit RentalRequested(rentalCount, materialId, msg.sender, deposit);
    }

    function approveRental(uint256 rentalId) external onlyOwner {
        Rental storage rental = rentals[rentalId];
        require(rental.status == RentalStatus.Pending, "Rental already processed");
        require(rental.renter != address(0), "Rental does not exist");

        rental.status = RentalStatus.Approved;
        rental.startTime = block.timestamp;
        rental.endTime = block.timestamp + rentalDurationSeconds; // For demo: 30 sec

        emit RentalApproved(rentalId);
    }

    function rejectRental(uint256 rentalId) external onlyOwner {
        Rental storage rental = rentals[rentalId];
        require(rental.status == RentalStatus.Pending, "Rental already processed");
        require(rental.renter != address(0), "Rental does not exist");

        rental.status = RentalStatus.Rejected;
        payable(rental.renter).transfer(rental.deposit); // Refund 100%

        emit RentalRejected(rentalId);
    }

    function confirmReturn(uint256 rentalId) external onlyOwner {
        Rental storage rental = rentals[rentalId];
        require(rental.status == RentalStatus.Approved, "Rental not approved");
        require(block.timestamp >= rental.endTime, "Rental period not ended");

        rental.status = RentalStatus.Returned;
        // Send rental price to owner, guarantee to renter
        payable(owner).transfer(rental.rentalPrice);
        payable(rental.renter).transfer(rental.guarantee);

        emit RentalReturned(rentalId);
        emit DepositReturned(rentalId, rental.renter, rental.guarantee);
    }

    // Single-field getters for each Rental property
    function getRentalId(uint256 rentalId) external view returns (uint256) {
        return rentals[rentalId].id;
    }
    function getRentalMaterialId(uint256 rentalId) external view returns (uint256) {
        return rentals[rentalId].materialId;
    }
    function getRentalRenter(uint256 rentalId) external view returns (address) {
        return rentals[rentalId].renter;
    }
    function getRentalDeposit(uint256 rentalId) external view returns (uint256) {
        return rentals[rentalId].deposit;
    }
    function getRentalPrice(uint256 rentalId) external view returns (uint256) {
        return rentals[rentalId].rentalPrice;
    }
    function getRentalGuarantee(uint256 rentalId) external view returns (uint256) {
        return rentals[rentalId].guarantee;
    }
    function getRentalStartTime(uint256 rentalId) external view returns (uint256) {
        return rentals[rentalId].startTime;
    }
    function getRentalEndTime(uint256 rentalId) external view returns (uint256) {
        return rentals[rentalId].endTime;
    }
    function getRentalStatus(uint256 rentalId) external view returns (RentalStatus) {
        return rentals[rentalId].status;
    }

    // Function to withdraw any stuck funds (only owner)
    function withdrawFunds() external onlyOwner {
        payable(owner).transfer(address(this).balance);
    }
} 