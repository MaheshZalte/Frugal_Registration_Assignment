package com.company;

import org.testng.annotations.*;
import org.openqa.selenium.*;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;

import java.io.File;
import java.nio.file.Files;
import java.time.Duration;

public class RegistrationTest {
    WebDriver driver;
    String baseUrl = "http://localhost:8000/index.html"; // adjust if different

    @BeforeClass
    public void setUp() {
        System.setProperty("webdriver.chrome.driver", "/path/to/chromedriver"); // change path
        driver = new ChromeDriver();
        driver.manage().timeouts().implicitlyWait(Duration.ofSeconds(5));
        driver.manage().window().maximize();
    }

    @AfterClass
    public void tearDown() {
        if (driver != null) driver.quit();
    }

    // helper for screenshot
    private void takeScreenshot(String name) {
        try {
            File src = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);
            Files.copy(src.toPath(), new File("screenshots/" + name).toPath());
        } catch (Exception e) {
            System.out.println("Screenshot failed: " + e);
        }
    }

    @Test(priority=1)
    public void negativeFlow_missingLastName_showsError() throws InterruptedException {
        driver.get(baseUrl);
        System.out.println("URL: " + driver.getCurrentUrl() + " | Title: " + driver.getTitle());

        driver.findElement(By.id("firstName")).sendKeys("Mahesh");
        // lastName intentionally skip
        driver.findElement(By.id("email")).sendKeys("mahesh.test@example.com");
        driver.findElement(By.id("phone")).sendKeys("+919812345678");
        driver.findElement(By.cssSelector("input[name='gender'][value='Male']")).click();

        // select country -> state -> city
        driver.findElement(By.id("country")).sendKeys("India");
        // wait for state to populate
        Thread.sleep(500);
        driver.findElement(By.id("state")).sendKeys("Maharashtra");
        Thread.sleep(300);
        driver.findElement(By.id("city")).sendKeys("Pune");

        driver.findElement(By.id("password")).sendKeys("StrongP@ss1");
        driver.findElement(By.id("confirmPassword")).sendKeys("StrongP@ss1");
        driver.findElement(By.id("terms")).click();

        // try submit
        WebElement submit = driver.findElement(By.id("submitBtn"));
        // It should be disabled — assert that or attempt to click and verify error text shown
        takeScreenshot("negative_before_submit.png");

        // Because submit is disabled, show form error: check last name error text presence
        String lastNameErr = driver.findElement(By.id("errLastName")).getText();
        System.out.println("LastName error text: " + lastNameErr);
        takeScreenshot("negative_error.png");
    }

    @Test(priority=2)
    public void positiveFlow_allValid_showsSuccess() throws InterruptedException {
        driver.get(baseUrl);
        driver.findElement(By.id("firstName")).sendKeys("Mahesh");
        driver.findElement(By.id("lastName")).sendKeys("Zalte");
        driver.findElement(By.id("email")).sendKeys("mahesh.ok@example.com");
        driver.findElement(By.id("phone")).sendKeys("+919812345678");
        driver.findElement(By.cssSelector("input[name='gender'][value='Male']")).click();

        driver.findElement(By.id("country")).sendKeys("India");
        Thread.sleep(400);
        driver.findElement(By.id("state")).sendKeys("Maharashtra");
        Thread.sleep(300);
        driver.findElement(By.id("city")).sendKeys("Pune");

        driver.findElement(By.id("password")).sendKeys("Str0ngP@ss!");
        driver.findElement(By.id("confirmPassword")).sendKeys("Str0ngP@ss!");
        driver.findElement(By.id("terms")).click();

        // Wait until form validation enables submit
        Thread.sleep(800);
        WebElement submit = driver.findElement(By.id("submitBtn"));
        if(submit.isEnabled()) submit.click();
        takeScreenshot("positive_after_submit.png");
        // optionally verify success alert
        Thread.sleep(1000);
        takeScreenshot("positive_success.png");
    }

    @Test(priority=3)
    public void logicFlow_countryStateCity_passwordStrength_and_confirmMismatch() throws InterruptedException {
        driver.get(baseUrl);
        // change country to USA and check phone format expects +1...
        driver.findElement(By.id("country")).sendKeys("USA");
        Thread.sleep(300);
        driver.findElement(By.id("state")).sendKeys("California");
        Thread.sleep(300);
        driver.findElement(By.id("city")).sendKeys("San Francisco");

        // invalid phone for USA
        driver.findElement(By.id("phone")).sendKeys("+919812345678"); // India format while country is USA
        takeScreenshot("logic_wrong_phone.png");

        // test password strength changes
        WebElement pw = driver.findElement(By.id("password"));
        pw.sendKeys("weak");
        takeScreenshot("logic_pw_weak.png");
        Thread.sleep(400);
        pw.clear();
        pw.sendKeys("Better1");
        takeScreenshot("logic_pw_better.png");
        Thread.sleep(400);
        pw.clear();
        pw.sendKeys("Str0ngP@ss!");
        takeScreenshot("logic_pw_strong.png");

        // confirm password mismatch
        driver.findElement(By.id("confirmPassword")).sendKeys("Different1");
        takeScreenshot("logic_confirm_mismatch.png");
    }
}
